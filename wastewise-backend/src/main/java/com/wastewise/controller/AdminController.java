package com.wastewise.controller;

import com.wastewise.dto.request.*;
import com.wastewise.dto.response.*;
import com.wastewise.entity.enums.ComplaintStatus;
import com.wastewise.security.UserPrincipal;
import com.wastewise.service.*;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AnalyticsService analyticsService;
    private final ComplaintService complaintService;
    private final AssignmentService assignmentService;
    private final AdminUserService adminUserService;
    private final ReportService reportService;

    public AdminController(
            AnalyticsService analyticsService,
            ComplaintService complaintService,
            AssignmentService assignmentService,
            AdminUserService adminUserService,
            ReportService reportService
    ) {
        this.analyticsService = analyticsService;
        this.complaintService = complaintService;
        this.assignmentService = assignmentService;
        this.adminUserService = adminUserService;
        this.reportService = reportService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardResponse> getDashboard() {
        return ResponseEntity.ok(analyticsService.getAdminDashboard());
    }

    @GetMapping("/complaints")
    public ResponseEntity<Page<ComplaintResponse>> listComplaints(
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String area,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @PageableDefault(size = 15) Pageable pageable
    ) {
        return ResponseEntity.ok(complaintService.getAllComplaintsFiltered(status, categoryId, area, fromDate, toDate, pageable));
    }

    @GetMapping("/complaints/{id}")
    public ResponseEntity<ComplaintResponse> getComplaintDetail(@PathVariable Long id) {
        return ResponseEntity.ok(complaintService.getComplaintById(id));
    }

    @PatchMapping("/complaints/{id}/verify")
    public ResponseEntity<ComplaintResponse> verifyOrReject(
            @PathVariable Long id,
            @Valid @RequestBody VerifyComplaintRequest request
    ) {
        return ResponseEntity.ok(complaintService.verifyOrRejectComplaint(id, request));
    }

    @PatchMapping("/complaints/{id}/priority")
    public ResponseEntity<ComplaintResponse> overridePriority(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody OverridePriorityRequest request
    ) {
        return ResponseEntity.ok(complaintService.overridePriority(id, principal.getId(), request));
    }

    @GetMapping("/complaints/{id}/priority-audits")
    public ResponseEntity<List<PriorityAuditResponse>> getPriorityAudits(@PathVariable Long id) {
        return ResponseEntity.ok(complaintService.getPriorityAudits(id));
    }

    @GetMapping("/complaints/{id}/recommend-workers")
    public ResponseEntity<List<WorkerRecommendationResponse>> recommendWorkers(@PathVariable Long id) {
        return ResponseEntity.ok(assignmentService.recommendWorkers(id));
    }

    @PostMapping("/tasks/assign")
    public ResponseEntity<CollectionTaskResponse> assignTask(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AssignTaskRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(assignmentService.assignWorker(request, principal.getId()));
    }

    @GetMapping("/citizens")
    public ResponseEntity<Page<UserSummaryResponse>> getCitizens(@PageableDefault(size = 15) Pageable pageable) {
        return ResponseEntity.ok(adminUserService.getCitizens(pageable));
    }

    @GetMapping("/workers")
    public ResponseEntity<List<WorkerProfileResponse>> getWorkers() {
        return ResponseEntity.ok(adminUserService.getAllWorkers());
    }

    @PostMapping("/workers")
    public ResponseEntity<WorkerProfileResponse> registerWorker(@Valid @RequestBody CreateWorkerRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminUserService.registerWorker(request));
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<UserSummaryResponse> toggleUserStatus(
            @PathVariable Long id,
            @RequestParam boolean active
    ) {
        return ResponseEntity.ok(adminUserService.toggleUserActive(id, active));
    }

    @GetMapping("/reports/csv")
    public ResponseEntity<byte[]> downloadCsv(@RequestParam(defaultValue = "monthly") String period) {
        byte[] csv = reportService.exportComplaintsCsv(period);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("text/csv"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"wastewise-report-" + period + ".csv\"")
                .body(csv);
    }

    @GetMapping("/reports/pdf")
    public ResponseEntity<byte[]> downloadPdf(@RequestParam(defaultValue = "monthly") String period) {
        byte[] pdf = reportService.exportComplaintsPdf(period);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"wastewise-report-" + period + ".pdf\"")
                .body(pdf);
    }
}
