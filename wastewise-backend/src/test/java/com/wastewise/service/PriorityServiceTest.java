package com.wastewise.service;

import com.wastewise.entity.*;
import com.wastewise.entity.enums.PriorityLevel;
import com.wastewise.entity.enums.WasteQuantity;
import com.wastewise.exception.BadRequestException;
import com.wastewise.repository.PriorityAuditRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PriorityServiceTest {

    @Mock
    private PriorityAuditRepository priorityAuditRepository;

    @InjectMocks
    private PriorityService priorityService;

    private Complaint complaint;

    @BeforeEach
    void setUp() {
        WasteCategory category = new WasteCategory();
        category.setName("Industrial Waste");
        category.setBaseHealthRiskScore(30);

        Location location = new Location();
        location.setSensitiveZone(true);

        complaint = new Complaint();
        complaint.setCategory(category);
        complaint.setLocation(location);
        complaint.setWasteQuantity(WasteQuantity.CRITICAL);
        complaint.setCreatedAt(LocalDateTime.now().minusHours(75));
    }

    @Test
    void shouldCalculateHighPriorityForCriticalSensitiveComplaint() {
        priorityService.calculateAndApplyPriority(complaint);
        assertEquals(100, complaint.getPriorityScore());
        assertEquals(PriorityLevel.HIGH, complaint.getPriorityLevel());
    }

    @Test
    void shouldCalculateLowPriorityForSmallNonSensitiveComplaint() {
        complaint.setWasteQuantity(WasteQuantity.LOW);
        complaint.getCategory().setBaseHealthRiskScore(10);
        complaint.getLocation().setSensitiveZone(false);
        complaint.setCreatedAt(LocalDateTime.now());

        priorityService.calculateAndApplyPriority(complaint);
        assertEquals(32, complaint.getPriorityScore());
        assertEquals(PriorityLevel.LOW, complaint.getPriorityLevel());
    }

    @Test
    void shouldRequireReasonWhenOverridingPriority() {
        User admin = new User();
        assertThrows(BadRequestException.class,
                () -> priorityService.overridePriority(complaint, admin, 85, "  "));
    }

    @Test
    void shouldRecordPriorityAuditOnValidOverride() {
        complaint.setPriorityScore(35);
        complaint.setPriorityLevel(PriorityLevel.LOW);
        User admin = new User();
        when(priorityAuditRepository.save(any(PriorityAudit.class))).thenAnswer(inv -> inv.getArgument(0));

        PriorityAudit audit = priorityService.overridePriority(complaint, admin, 88, "Near primary school");
        assertEquals(35, audit.getPreviousScore());
        assertEquals(88, audit.getNewScore());
        assertEquals(PriorityLevel.HIGH, complaint.getPriorityLevel());
    }
}
