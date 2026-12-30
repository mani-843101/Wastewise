package com.wastewise.service;

import com.wastewise.dto.response.AdminDashboardResponse;
import com.wastewise.dto.response.ChartPointResponse;
import com.wastewise.entity.enums.ComplaintStatus;
import com.wastewise.entity.enums.Role;
import com.wastewise.entity.enums.TaskStatus;
import com.wastewise.repository.CollectionTaskRepository;
import com.wastewise.repository.ComplaintRepository;
import com.wastewise.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AnalyticsService {

    private final UserRepository userRepository;
    private final ComplaintRepository complaintRepository;
    private final CollectionTaskRepository collectionTaskRepository;

    public AnalyticsService(
            UserRepository userRepository,
            ComplaintRepository complaintRepository,
            CollectionTaskRepository collectionTaskRepository
    ) {
        this.userRepository = userRepository;
        this.complaintRepository = complaintRepository;
        this.collectionTaskRepository = collectionTaskRepository;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getAdminDashboard() {
        long totalCitizens = userRepository.countByRole(Role.CITIZEN);
        long registeredWorkers = userRepository.countByRole(Role.WORKER);
        long totalComplaints = complaintRepository.count();
        long pendingComplaints = complaintRepository.countByStatus(ComplaintStatus.SUBMITTED)
                + complaintRepository.countByStatus(ComplaintStatus.VERIFIED);
        long resolvedComplaints = complaintRepository.countByStatus(ComplaintStatus.RESOLVED);
        long activeTasks = collectionTaskRepository.countByStatusIn(
                List.of(TaskStatus.ASSIGNED, TaskStatus.ACCEPTED, TaskStatus.IN_PROGRESS)
        );

        return new AdminDashboardResponse(
                totalCitizens,
                registeredWorkers,
                totalComplaints,
                pendingComplaints,
                resolvedComplaints,
                activeTasks,
                mapPoints(complaintRepository.countGroupByMonth()),
                mapPoints(complaintRepository.countGroupByCategory()),
                mapPoints(complaintRepository.countGroupByStatus()),
                mapPoints(collectionTaskRepository.countCompletedTasksPerWorker()),
                mapPoints(complaintRepository.countGroupByArea())
        );
    }

    private List<ChartPointResponse> mapPoints(List<Object[]> rows) {
        return rows.stream()
                .map(row -> new ChartPointResponse(
                        row[0] != null ? row[0].toString() : "Unknown",
                        ((Number) row[1]).longValue()
                ))
                .toList();
    }
}
