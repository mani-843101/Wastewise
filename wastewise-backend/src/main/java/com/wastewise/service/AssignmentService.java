package com.wastewise.service;

import com.wastewise.dto.request.AssignTaskRequest;
import com.wastewise.dto.response.CollectionTaskResponse;
import com.wastewise.dto.response.WorkerRecommendationResponse;
import com.wastewise.entity.*;
import com.wastewise.entity.enums.ComplaintStatus;
import com.wastewise.entity.enums.NotificationType;
import com.wastewise.entity.enums.TaskStatus;
import com.wastewise.entity.enums.WorkerAvailability;
import com.wastewise.exception.BadRequestException;
import com.wastewise.exception.ResourceNotFoundException;
import com.wastewise.mapper.ComplaintMapper;
import com.wastewise.repository.*;
import com.wastewise.util.GeoDistanceUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
public class AssignmentService {

    private final ComplaintRepository complaintRepository;
    private final WorkerProfileRepository workerProfileRepository;
    private final CollectionTaskRepository collectionTaskRepository;
    private final TaskHistoryRepository taskHistoryRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final ComplaintMapper complaintMapper;

    public AssignmentService(
            ComplaintRepository complaintRepository,
            WorkerProfileRepository workerProfileRepository,
            CollectionTaskRepository collectionTaskRepository,
            TaskHistoryRepository taskHistoryRepository,
            UserRepository userRepository,
            NotificationService notificationService,
            ComplaintMapper complaintMapper
    ) {
        this.complaintRepository = complaintRepository;
        this.workerProfileRepository = workerProfileRepository;
        this.collectionTaskRepository = collectionTaskRepository;
        this.taskHistoryRepository = taskHistoryRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.complaintMapper = complaintMapper;
    }

    @Transactional(readOnly = true)
    public List<WorkerRecommendationResponse> recommendWorkers(Long complaintId) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));

        Location loc = complaint.getLocation();
        List<WorkerProfile> activeWorkers = workerProfileRepository.findByUserActiveTrue();

        return activeWorkers.stream()
                .filter(w -> w.getAvailability() != WorkerAvailability.OFF_DUTY)
                .map(w -> {
                    double distanceKm = GeoDistanceUtil.haversineKm(
                            w.getCurrentLat(), w.getCurrentLng(),
                            loc.getLatitude(), loc.getLongitude()
                    );
                    boolean areaMatch = w.getServiceArea() != null
                            && loc.getAreaName() != null
                            && w.getServiceArea().equalsIgnoreCase(loc.getAreaName());

                    double availabilityPts = w.getAvailability() == WorkerAvailability.AVAILABLE ? 40.0 : 15.0;
                    double areaPts = areaMatch ? 25.0 : 0.0;
                    double distancePts = Math.max(0.0, 20.0 - Math.min(20.0, distanceKm * 2.0));
                    double workloadPts = Math.max(0.0, 15.0 - (w.getActiveTaskCount() * 3.0));
                    double totalScore = Math.round((availabilityPts + areaPts + distancePts + workloadPts) * 10.0) / 10.0;

                    return new WorkerRecommendationResponse(
                            w.getId(),
                            w.getUser().getFullName(),
                            w.getEmployeeCode(),
                            w.getServiceArea(),
                            w.getAvailability(),
                            w.getActiveTaskCount(),
                            distanceKm,
                            areaMatch,
                            totalScore
                    );
                })
                .sorted(Comparator.comparingDouble(WorkerRecommendationResponse::recommendationScore).reversed())
                .toList();
    }

    @Transactional
    public CollectionTaskResponse assignWorker(AssignTaskRequest request, Long adminUserId) {
        Complaint complaint = complaintRepository.findById(request.complaintId())
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));

        if (complaint.getStatus() == ComplaintStatus.REJECTED || complaint.getStatus() == ComplaintStatus.RESOLVED) {
            throw new BadRequestException("Cannot assign a worker to a rejected or resolved complaint");
        }
        if (collectionTaskRepository.findByComplaintId(complaint.getId()).isPresent()) {
            throw new BadRequestException("A collection task is already assigned to this complaint");
        }

        WorkerProfile worker = workerProfileRepository.findById(request.workerId())
                .orElseThrow(() -> new ResourceNotFoundException("Worker profile not found"));

        if (!worker.getUser().isActive()) {
            throw new BadRequestException("Cannot assign task to a deactivated worker");
        }
        if (worker.getAvailability() == WorkerAvailability.OFF_DUTY) {
            throw new BadRequestException("Selected worker is currently OFF_DUTY");
        }

        User admin = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found"));

        CollectionTask task = new CollectionTask();
        task.setComplaint(complaint);
        task.setWorker(worker);
        task.setAssignedByAdmin(admin);
        task.setStatus(TaskStatus.ASSIGNED);
        CollectionTask savedTask = collectionTaskRepository.save(task);

        TaskHistory history = new TaskHistory();
        history.setTask(savedTask);
        history.setChangedBy(admin);
        history.setPreviousStatus(null);
        history.setNewStatus(TaskStatus.ASSIGNED.name());
        history.setNotes(request.notes() != null && !request.notes().isBlank()
                ? request.notes().trim()
                : "Assigned by municipal administrator");
        taskHistoryRepository.save(history);
        savedTask.getHistory().add(history);

        worker.setActiveTaskCount(worker.getActiveTaskCount() + 1);
        if (worker.getActiveTaskCount() >= 3) {
            worker.setAvailability(WorkerAvailability.BUSY);
        }
        workerProfileRepository.save(worker);

        complaint.setStatus(ComplaintStatus.ASSIGNED);
        complaintRepository.save(complaint);

        notificationService.notifyUser(
                worker.getUser(),
                "New Collection Task Assigned",
                "You have been assigned complaint " + complaint.getTicketNumber() + " (" + complaint.getTitle() + ").",
                NotificationType.TASK_ASSIGNED,
                savedTask.getId()
        );

        notificationService.notifyUser(
                complaint.getCitizen().getUser(),
                "Worker Assigned to Complaint",
                "A collection worker has been assigned to your complaint " + complaint.getTicketNumber() + ".",
                NotificationType.TASK_ASSIGNED,
                complaint.getId()
        );

        return complaintMapper.toTaskResponse(savedTask);
    }
}
