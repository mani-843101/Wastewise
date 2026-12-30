package com.wastewise.controller;

import com.wastewise.dto.request.CreateComplaintRequest;
import com.wastewise.dto.request.CreateFeedbackRequest;
import com.wastewise.dto.response.CitizenDashboardResponse;
import com.wastewise.dto.response.ComplaintResponse;
import com.wastewise.dto.response.FeedbackResponse;
import com.wastewise.security.UserPrincipal;
import com.wastewise.service.ComplaintService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/citizen")
public class CitizenController {

    private final ComplaintService complaintService;

    public CitizenController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<CitizenDashboardResponse> getDashboard(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(complaintService.getCitizenDashboard(principal.getId()));
    }

    @PostMapping(value = "/complaints", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ComplaintResponse> submitComplaint(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestPart("complaint") CreateComplaintRequest request,
            @RequestPart(value = "images", required = false) List<MultipartFile> images
    ) {
        ComplaintResponse created = complaintService.submitComplaint(principal.getId(), request, images);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/complaints")
    public ResponseEntity<Page<ComplaintResponse>> getMyComplaints(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String query,
            @PageableDefault(size = 10) Pageable pageable
    ) {
        return ResponseEntity.ok(complaintService.getCitizenComplaints(principal.getId(), query, pageable));
    }

    @GetMapping("/complaints/{id}")
    public ResponseEntity<ComplaintResponse> getComplaintDetail(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(complaintService.getCitizenComplaintDetail(principal.getId(), id));
    }

    @PostMapping("/complaints/{id}/feedback")
    public ResponseEntity<FeedbackResponse> submitFeedback(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody CreateFeedbackRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(complaintService.submitFeedback(principal.getId(), id, request));
    }

    @GetMapping("/feedback")
    public ResponseEntity<Page<FeedbackResponse>> getMyFeedback(
            @AuthenticationPrincipal UserPrincipal principal,
            @PageableDefault(size = 10) Pageable pageable
    ) {
        return ResponseEntity.ok(complaintService.getCitizenFeedbackHistory(principal.getId(), pageable));
    }
}
