package com.wastewise.controller;

import com.wastewise.dto.request.UpdateWorkerAvailabilityRequest;
import com.wastewise.dto.response.CollectionTaskResponse;
import com.wastewise.dto.response.ComplaintResponse;
import com.wastewise.dto.response.MessageResponse;
import com.wastewise.dto.response.WorkerDashboardResponse;
import com.wastewise.entity.enums.TaskStatus;
import com.wastewise.security.UserPrincipal;
import com.wastewise.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/worker")
public class WorkerController {

    private final TaskService taskService;

    public WorkerController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<WorkerDashboardResponse> getDashboard(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(taskService.getWorkerDashboard(principal.getId()));
    }

    @GetMapping("/tasks")
    public ResponseEntity<Page<CollectionTaskResponse>> getMyTasks(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) TaskStatus status,
            @PageableDefault(size = 10) Pageable pageable
    ) {
        return ResponseEntity.ok(taskService.getWorkerTasks(principal.getId(), status, pageable));
    }

    @GetMapping("/tasks/{id}")
    public ResponseEntity<ComplaintResponse> getTaskDetail(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(taskService.getWorkerTaskComplaintDetail(principal.getId(), id));
    }

    @PatchMapping("/tasks/{id}/accept")
    public ResponseEntity<CollectionTaskResponse> acceptTask(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(taskService.acceptTask(principal.getId(), id));
    }

    @PatchMapping("/tasks/{id}/start")
    public ResponseEntity<CollectionTaskResponse> startTask(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(taskService.startTask(principal.getId(), id));
    }

    @PostMapping(value = "/tasks/{id}/complete", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CollectionTaskResponse> completeTask(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @RequestParam(required = false) String remarks,
            @RequestPart("photo") MultipartFile afterPhoto
    ) {
        return ResponseEntity.ok(taskService.completeTask(principal.getId(), id, remarks, afterPhoto));
    }

    @PatchMapping("/availability")
    public ResponseEntity<MessageResponse> updateAvailability(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateWorkerAvailabilityRequest request
    ) {
        taskService.updateAvailability(principal.getId(), request);
        return ResponseEntity.ok(new MessageResponse("Availability updated successfully"));
    }
}
