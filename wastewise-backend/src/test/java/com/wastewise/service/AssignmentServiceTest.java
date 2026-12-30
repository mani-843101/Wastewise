package com.wastewise.service;

import com.wastewise.dto.response.WorkerRecommendationResponse;
import com.wastewise.entity.*;
import com.wastewise.entity.enums.WorkerAvailability;
import com.wastewise.mapper.ComplaintMapper;
import com.wastewise.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AssignmentServiceTest {

    @Mock private ComplaintRepository complaintRepository;
    @Mock private WorkerProfileRepository workerProfileRepository;
    @Mock private CollectionTaskRepository collectionTaskRepository;
    @Mock private TaskHistoryRepository taskHistoryRepository;
    @Mock private UserRepository userRepository;
    @Mock private NotificationService notificationService;
    @Mock private ComplaintMapper complaintMapper;

    @InjectMocks
    private AssignmentService assignmentService;

    @Test
    void shouldRankAvailableLocalWorkerHigherThanBusyRemoteWorker() {
        Location loc = new Location();
        loc.setAreaName("Indiranagar");
        loc.setLatitude(new BigDecimal("12.9716"));
        loc.setLongitude(new BigDecimal("77.5946"));

        Complaint complaint = new Complaint();
        complaint.setId(1L);
        complaint.setLocation(loc);

        User u1 = new User(); u1.setFullName("Local Worker"); u1.setActive(true);
        WorkerProfile w1 = new WorkerProfile();
        w1.setId(10L); w1.setUser(u1); w1.setEmployeeCode("WRK-01");
        w1.setServiceArea("Indiranager"); w1.setAvailability(WorkerAvailability.AVAILABLE);
        w1.setActiveTaskCount(0); w1.setCurrentLat(new BigDecimal("12.9720")); w1.setCurrentLng(new BigDecimal("77.5950"));

        User u2 = new User(); u2.setFullName("Remote Worker"); u2.setActive(true);
        WorkerProfile w2 = new WorkerProfile();
        w2.setId(20L); w2.setUser(u2); w2.setEmployeeCode("WRK-02");
        w2.setServiceArea("Whitefield"); w2.setAvailability(WorkerAvailability.BUSY);
        w2.setActiveTaskCount(3); w2.setCurrentLat(new BigDecimal("12.9698")); w2.setCurrentLng(new BigDecimal("77.7500"));

        when(complaintRepository.findById(1L)).thenReturn(Optional.of(complaint));
        when(workerProfileRepository.findByUserActiveTrue()).thenReturn(List.of(w2, w1));

        List<WorkerRecommendationResponse> result = assignmentService.recommendWorkers(1L);
        assertEquals(2, result.size());
        assertEquals("WRK-01", result.get(0).employeeCode());
        assertTrue(result.get(0).serviceAreaMatch());
    }
}
