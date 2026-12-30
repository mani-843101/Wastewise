package com.wastewise.service;

import com.wastewise.dto.request.UpdateWorkerAvailabilityRequest;
import com.wastewise.dto.response.CollectionTaskResponse;
import com.wastewise.dto.response.ComplaintResponse;
import com.wastewise.dto.response.WorkerDashboardResponse;
import com.wastewise.entity.*;
import com.wastewise.entity.enums.*;
import com.wastewise.exception.BadRequestException;
import com.wastewise.exception.ResourceNotFoundException;
import com.wastewise.exception.UnauthorizedActionException;
import com.wastewise.mapper.ComplaintMapper;
import com.wastewise.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TaskService {

    private final CollectionTaskRepository taskRepository;
    private final WorkerProfileRepository workerProfileRepository;
    private final TaskHistoryRepository taskHistoryRepository;
    private final ComplaintRepository complaintRepository;
    private final ComplaintImageRepository complaintImageRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;
    private final NotificationService notificationService;
    private final ComplaintMapper complaintMapper;

    public TaskService(
            CollectionTaskRepository taskRepository,
            WorkerProfileRepository workerProfileRepository,
            TaskHistoryRepository taskHistoryRepository,
            ComplaintRepository complaintRepository,
            ComplaintImageRepository complaintImageRepository,
            UserRepository userRepository,
            FileStorageService fileStorageService,
            NotificationService notificationService,
            ComplaintMapper complaintMapper
    ) {
        this.taskRepository = taskRepository;
        this.workerProfileRepository = workerProfileRepository;
        this.taskHistoryRepository = taskHistoryRepository;
        this.complaintRepository = complaintRepository;
        this.complaintImageRepository = complaintImageRepository;
        this.userRepository = userRepository;
        this.fileStorageService = fileStorageService;
        this.notificationService = notificationService;
        this.complaintMapper = complaintMapper;
    }

    @Transactional(readOnly = true)
    public WorkerDashboardResponse getWorkerDashboard(Long workerUserId) {
        WorkerProfile worker = getWorkerByUserId(workerUserId);

        long total = taskRepository.countByWorkerId(worker.getId());
        long pending = taskRepository.countByWorkerIdAndStatus(worker.getId(), TaskStatus.ASSIGNED)
                + taskRepository.countByWorkerIdAndStatus(worker.getId(), TaskStatus.ACCEPTED);
        long inProgress = taskRepository.countByWorkerIdAndStatus(worker.getId(), TaskStatus.IN_PROGRESS);
        long completed = taskRepository.countByWorkerIdAndStatus(worker.getId(), TaskStatus.COMPLETED);

        List<CollectionTaskResponse> activeTasks = taskRepository
                .findByWorkerIdOrderByAssignedAtDesc(worker.getId(), PageRequest.of(0, 10))
                .getContent().stream()
                .filter(t -> t.getStatus() != TaskStatus.COMPLETED)
                .map(complaintMapper::toTaskResponse)
                .toList();

        return new WorkerDashboardResponse(total, pending, inProgress, completed, worker.getAvailability(), activeTasks);
    }

    @Transactional(readOnly = true)
    public Page<CollectionTaskResponse> getWorkerTasks(Long workerUserId, TaskStatus status, Pageable pageable) {
        WorkerProfile worker = getWorkerByUserId(workerUserId);
        Page<CollectionTask> page = status != null
                ? taskRepository.findByWorkerIdAndStatusOrderByAssignedAtDesc(worker.getId(), status, pageable)
                : taskRepository.findByWorkerIdOrderByAssignedAtDesc(worker.getId(), pageable);
        return page.map(complaintMapper::toTaskResponse);
    }

    @Transactional(readOnly = true)
    public ComplaintResponse getWorkerTaskComplaintDetail(Long workerUserId, Long taskId) {
        CollectionTask task = getOwnedTask(workerUserId, taskId);
        return complaintMapper.toResponse(task.getComplaint());
    }

    @Transactional
    public CollectionTaskResponse acceptTask(Long workerUserId, Long taskId) {
        CollectionTask task = getOwnedTask(workerUserId, taskId);
        if (task.getStatus() != TaskStatus.ASSIGNED) {
            throw new BadRequestException("Only ASSIGNED tasks can be accepted");
        }
        String prev = task.getStatus().name();
        task.setStatus(TaskStatus.ACCEPTED);
        task.setAcceptedAt(LocalDateTime.now());
        recordHistory(task, task.getWorker().getUser(), prev, TaskStatus.ACCEPTED.name(), "Worker accepted the task");
        return complaintMapper.toTaskResponse(taskRepository.save(task));
    }

    @Transactional
    public CollectionTaskResponse startTask(Long workerUserId, Long taskId) {
        CollectionTask task = getOwnedTask(workerUserId, taskId);
        if (task.getStatus() != TaskStatus.ASSIGNED && task.getStatus() != TaskStatus.ACCEPTED) {
            throw new BadRequestException("Task cannot be started from status: " + task.getStatus());
        }
        String prev = task.getStatus().name();
        task.setStatus(TaskStatus.IN_PROGRESS);
        if (task.getAcceptedAt() == null) {
            task.setAcceptedAt(LocalDateTime.now());
        }
        task.setStartedAt(LocalDateTime.now());

        Complaint complaint = task.getComplaint();
        complaint.setStatus(ComplaintStatus.IN_PROGRESS);
        complaintRepository.save(complaint);

        recordHistory(task, task.getWorker().getUser(), prev, TaskStatus.IN_PROGRESS.name(), "Collection started");

        notificationService.notifyUser(
                complaint.getCitizen().getUser(),
                "Collection Started",
                "Waste collection has started for complaint " + complaint.getTicketNumber() + ".",
                NotificationType.COLLECTION_STARTED,
                complaint.getId()
        );

        return complaintMapper.toTaskResponse(taskRepository.save(task));
    }

    @Transactional
    public CollectionTaskResponse completeTask(Long workerUserId, Long taskId, String remarks, MultipartFile afterPhoto) {
        CollectionTask task = getOwnedTask(workerUserId, taskId);
        if (task.getStatus() != TaskStatus.IN_PROGRESS) {
            throw new BadRequestException("Task must be IN_PROGRESS before it can be completed");
        }
        if (afterPhoto == null || afterPhoto.isEmpty()) {
            throw new BadRequestException("Completion proof photograph is required");
        }

        String storedName = fileStorageService.storeImage(afterPhoto);
        Complaint complaint = task.getComplaint();

        ComplaintImage proof = new ComplaintImage();
        proof.setComplaint(complaint);
        proof.setFileName(storedName);
        proof.setFilePath(storedName);
        proof.setImageType(ImageType.AFTER_COLLECTION);
        proof.setUploadedBy(task.getWorker().getUser());
        complaintImageRepository.save(proof);
        complaint.getImages().add(proof);

        String prev = task.getStatus().name();
        task.setStatus(TaskStatus.COMPLETED);
        task.setCompletedAt(LocalDateTime.now());
        task.setWorkerRemarks(remarks != null ? remarks.trim() : null);

        complaint.setStatus(ComplaintStatus.RESOLVED);
        complaint.setResolvedAt(LocalDateTime.now());
        complaintRepository.save(complaint);

        WorkerProfile worker = task.getWorker();
        worker.setActiveTaskCount(Math.max(0, worker.getActiveTaskCount() - 1));
        worker.setCompletedTaskCount(worker.getCompletedTaskCount() + 1);
        if (worker.getActiveTaskCount() < 3 && worker.getAvailability() == WorkerAvailability.BUSY) {
            worker.setAvailability(WorkerAvailability.AVAILABLE);
        }
        workerProfileRepository.save(worker);

        recordHistory(task, worker.getUser(), prev, TaskStatus.COMPLETED.name(),
                remarks != null && !remarks.isBlank() ? remarks.trim() : "Collection completed");

        notificationService.notifyUser(
                complaint.getCitizen().getUser(),
                "Complaint Resolved",
                "Your waste complaint " + complaint.getTicketNumber() + " has been resolved. You can now view after-collection photos and submit feedback.",
                NotificationType.COMPLAINT_RESOLVED,
                complaint.getId()
        );

        for (User admin : userRepository.findByRoleAndActiveTrue(Role.ADMIN)) {
            notificationService.notifyUser(
                    admin,
                    "Collection Completed: " + complaint.getTicketNumber(),
                    worker.getUser().getFullName() + " completed cleanup for \"" + complaint.getTitle() + "\".",
                    NotificationType.COLLECTION_COMPLETED,
                    complaint.getId()
            );
        }

        return complaintMapper.toTaskResponse(taskRepository.save(task));
    }

    @Transactional
    public void updateAvailability(Long workerUserId, UpdateWorkerAvailabilityRequest request) {
        WorkerProfile worker = getWorkerByUserId(workerUserId);
        worker.setAvailability(request.availability());
        if (request.currentLat() != null) {
            worker.setCurrentLat(request.currentLat());
        }
        if (request.currentLng() != null) {
            worker.setCurrentLng(request.currentLng());
        }
        workerProfileRepository.save(worker);
    }

    private WorkerProfile getWorkerByUserId(Long userId) {
        return workerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Worker profile not found"));
    }

    private CollectionTask getOwnedTask(Long workerUserId, Long taskId) {
        CollectionTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Collection task not found"));
        if (!task.getWorker().getUser().getId().equals(workerUserId)) {
            throw new UnauthorizedActionException("You are not authorized to access or modify another worker's task");
        }
        return task;
    }

    private void recordHistory(CollectionTask task, User actor, String prev, String next, String notes) {
        TaskHistory history = new TaskHistory();
        history.setTask(task);
        history.setChangedBy(actor);
        history.setPreviousStatus(prev);
        history.setNewStatus(next);
        history.setNotes(notes);
        taskHistoryRepository.save(history);
        task.getHistory().add(history);
    }
}
