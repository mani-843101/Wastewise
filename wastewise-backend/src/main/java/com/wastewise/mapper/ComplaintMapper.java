package com.wastewise.mapper;

import com.wastewise.dto.response.*;
import com.wastewise.entity.*;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ComplaintMapper {

    public ComplaintResponse toResponse(Complaint complaint) {
        Location loc = complaint.getLocation();
        LocationResponse locationResponse = new LocationResponse(
                loc.getId(),
                loc.getAddressLine(),
                loc.getAreaName(),
                loc.getCity(),
                loc.getPostalCode(),
                loc.getLatitude(),
                loc.getLongitude(),
                loc.isSensitiveZone()
        );

        List<ComplaintImageResponse> images = complaint.getImages().stream()
                .map(img -> new ComplaintImageResponse(
                        img.getId(),
                        img.getFileName(),
                        "/api/files/" + img.getFileName(),
                        img.getImageType(),
                        img.getUploadedAt()
                ))
                .toList();

        CollectionTaskResponse taskResponse = complaint.getCollectionTask() != null
                ? toTaskResponse(complaint.getCollectionTask())
                : null;

        FeedbackResponse feedbackResponse = complaint.getFeedback() != null
                ? toFeedbackResponse(complaint.getFeedback())
                : null;

        return new ComplaintResponse(
                complaint.getId(),
                complaint.getTicketNumber(),
                complaint.getTitle(),
                complaint.getDescription(),
                complaint.getCategory().getName(),
                complaint.getCategory().getId(),
                complaint.getWasteQuantity(),
                complaint.getStatus(),
                complaint.getPriorityScore(),
                complaint.getPriorityLevel(),
                complaint.getRejectionReason(),
                complaint.getCitizen().getUser().getFullName(),
                complaint.getCitizen().getUser().getPhone(),
                locationResponse,
                images,
                taskResponse,
                feedbackResponse,
                complaint.getCreatedAt(),
                complaint.getUpdatedAt(),
                complaint.getResolvedAt()
        );
    }

    public CollectionTaskResponse toTaskResponse(CollectionTask task) {
        List<TaskHistoryResponse> history = task.getHistory().stream()
                .map(h -> new TaskHistoryResponse(
                        h.getId(),
                        h.getPreviousStatus(),
                        h.getNewStatus(),
                        h.getChangedBy().getFullName(),
                        h.getNotes(),
                        h.getChangedAt()
                ))
                .toList();

        return new CollectionTaskResponse(
                task.getId(),
                task.getComplaint().getId(),
                task.getComplaint().getTicketNumber(),
                task.getComplaint().getTitle(),
                task.getWorker().getId(),
                task.getWorker().getUser().getFullName(),
                task.getWorker().getUser().getPhone(),
                task.getWorker().getEmployeeCode(),
                task.getStatus(),
                task.getWorkerRemarks(),
                task.getAssignedAt(),
                task.getAcceptedAt(),
                task.getStartedAt(),
                task.getCompletedAt(),
                history
        );
    }

    public FeedbackResponse toFeedbackResponse(Feedback feedback) {
        return new FeedbackResponse(
                feedback.getId(),
                feedback.getComplaint().getId(),
                feedback.getComplaint().getTicketNumber(),
                feedback.getRating(),
                feedback.getComments(),
                feedback.getCreatedAt()
        );
    }

    public WorkerProfileResponse toWorkerResponse(WorkerProfile wp) {
        User u = wp.getUser();
        return new WorkerProfileResponse(
                wp.getId(),
                u.getId(),
                u.getFullName(),
                u.getEmail(),
                u.getPhone(),
                wp.getEmployeeCode(),
                wp.getServiceArea(),
                wp.getCurrentLat(),
                wp.getCurrentLng(),
                wp.getAvailability(),
                wp.getActiveTaskCount(),
                wp.getCompletedTaskCount(),
                u.isActive()
        );
    }
}
