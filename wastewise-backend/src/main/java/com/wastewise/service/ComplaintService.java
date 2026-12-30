package com.wastewise.service;

import com.wastewise.dto.request.CreateComplaintRequest;
import com.wastewise.dto.request.CreateFeedbackRequest;
import com.wastewise.dto.request.OverridePriorityRequest;
import com.wastewise.dto.request.VerifyComplaintRequest;
import com.wastewise.dto.response.*;
import com.wastewise.entity.*;
import com.wastewise.entity.enums.ComplaintStatus;
import com.wastewise.entity.enums.ImageType;
import com.wastewise.entity.enums.NotificationType;
import com.wastewise.entity.enums.Role;
import com.wastewise.exception.BadRequestException;
import com.wastewise.exception.ResourceNotFoundException;
import com.wastewise.exception.UnauthorizedActionException;
import com.wastewise.mapper.ComplaintMapper;
import com.wastewise.repository.*;
import com.wastewise.util.TicketNumberGenerator;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final CitizenProfileRepository citizenProfileRepository;
    private final WasteCategoryRepository wasteCategoryRepository;
    private final ComplaintImageRepository complaintImageRepository;
    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;
    private final PriorityService priorityService;
    private final FileStorageService fileStorageService;
    private final NotificationService notificationService;
    private final ComplaintMapper complaintMapper;

    public ComplaintService(
            ComplaintRepository complaintRepository,
            CitizenProfileRepository citizenProfileRepository,
            WasteCategoryRepository wasteCategoryRepository,
            ComplaintImageRepository complaintImageRepository,
            FeedbackRepository feedbackRepository,
            UserRepository userRepository,
            PriorityService priorityService,
            FileStorageService fileStorageService,
            NotificationService notificationService,
            ComplaintMapper complaintMapper
    ) {
        this.complaintRepository = complaintRepository;
        this.citizenProfileRepository = citizenProfileRepository;
        this.wasteCategoryRepository = wasteCategoryRepository;
        this.complaintImageRepository = complaintImageRepository;
        this.feedbackRepository = feedbackRepository;
        this.userRepository = userRepository;
        this.priorityService = priorityService;
        this.fileStorageService = fileStorageService;
        this.notificationService = notificationService;
        this.complaintMapper = complaintMapper;
    }

    @Transactional
    public ComplaintResponse submitComplaint(Long citizenUserId, CreateComplaintRequest request, List<MultipartFile> images) {
        CitizenProfile citizen = citizenProfileRepository.findByUserId(citizenUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Citizen profile not found"));

        WasteCategory category = wasteCategoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Waste category not found"));

        Location location = new Location();
        location.setAddressLine(request.addressLine().trim());
        location.setAreaName(request.areaName().trim());
        location.setCity(request.city() != null ? request.city().trim() : null);
        location.setPostalCode(request.postalCode() != null ? request.postalCode().trim() : null);
        location.setLatitude(request.latitude());
        location.setLongitude(request.longitude());
        location.setSensitiveZone(request.sensitiveZone());

        Complaint complaint = new Complaint();
        complaint.setTicketNumber(TicketNumberGenerator.nextTicketNumber());
        complaint.setCitizen(citizen);
        complaint.setCategory(category);
        complaint.setLocation(location);
        complaint.setTitle(request.title().trim());
        complaint.setDescription(request.description().trim());
        complaint.setWasteQuantity(request.wasteQuantity());
        complaint.setStatus(ComplaintStatus.SUBMITTED);

        priorityService.calculateAndApplyPriority(complaint);
        Complaint saved = complaintRepository.save(complaint);

        if (images != null && !images.isEmpty()) {
            for (MultipartFile file : images) {
                if (file != null && !file.isEmpty()) {
                    String storedName = fileStorageService.storeImage(file);
                    ComplaintImage img = new ComplaintImage();
                    img.setComplaint(saved);
                    img.setFileName(storedName);
                    img.setFilePath(storedName);
                    img.setImageType(ImageType.BEFORE_COLLECTION);
                    img.setUploadedBy(citizen.getUser());
                    complaintImageRepository.save(img);
                    saved.getImages().add(img);
                }
            }
        }

        notificationService.notifyUser(
                citizen.getUser(),
                "Complaint Submitted",
                "Your waste complaint " + saved.getTicketNumber() + " has been submitted and is awaiting verification.",
                NotificationType.COMPLAINT_SUBMITTED,
                saved.getId()
        );

        for (User admin : userRepository.findByRoleAndActiveTrue(Role.ADMIN)) {
            notificationService.notifyUser(
                    admin,
                    "New Complaint: " + saved.getTicketNumber(),
                    citizen.getUser().getFullName() + " reported \"" + saved.getTitle() + "\" in " + saved.getLocation().getAreaName() + " (" + saved.getPriorityLevel() + ").",
                    NotificationType.COMPLAINT_SUBMITTED,
                    saved.getId()
            );
        }

        return complaintMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public CitizenDashboardResponse getCitizenDashboard(Long citizenUserId) {
        CitizenProfile citizen = citizenProfileRepository.findByUserId(citizenUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Citizen profile not found"));

        long total = complaintRepository.countByCitizenId(citizen.getId());
        long pending = complaintRepository.countByCitizenIdAndStatus(citizen.getId(), ComplaintStatus.SUBMITTED)
                + complaintRepository.countByCitizenIdAndStatus(citizen.getId(), ComplaintStatus.VERIFIED);
        long inProgress = complaintRepository.countByCitizenIdAndStatus(citizen.getId(), ComplaintStatus.ASSIGNED)
                + complaintRepository.countByCitizenIdAndStatus(citizen.getId(), ComplaintStatus.IN_PROGRESS);
        long resolved = complaintRepository.countByCitizenIdAndStatus(citizen.getId(), ComplaintStatus.RESOLVED);

        List<ComplaintResponse> recent = complaintRepository
                .findByCitizenIdOrderByCreatedAtDesc(citizen.getId(), PageRequest.of(0, 5))
                .getContent()
                .stream()
                .map(complaintMapper::toResponse)
                .toList();

        return new CitizenDashboardResponse(total, pending, inProgress, resolved, recent);
    }

    @Transactional(readOnly = true)
    public Page<ComplaintResponse> getCitizenComplaints(Long citizenUserId, String query, Pageable pageable) {
        CitizenProfile citizen = citizenProfileRepository.findByUserId(citizenUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Citizen profile not found"));

        Page<Complaint> page = (query != null && !query.isBlank())
                ? complaintRepository.searchByCitizen(citizen.getId(), query.trim(), pageable)
                : complaintRepository.findByCitizenIdOrderByCreatedAtDesc(citizen.getId(), pageable);

        return page.map(complaintMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public ComplaintResponse getCitizenComplaintDetail(Long citizenUserId, Long complaintId) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));

        if (!complaint.getCitizen().getUser().getId().equals(citizenUserId)) {
            throw new UnauthorizedActionException("You can only view your own complaints");
        }
        return complaintMapper.toResponse(complaint);
    }

    @Transactional
    public FeedbackResponse submitFeedback(Long citizenUserId, Long complaintId, CreateFeedbackRequest request) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));

        if (!complaint.getCitizen().getUser().getId().equals(citizenUserId)) {
            throw new UnauthorizedActionException("You can only rate your own complaints");
        }
        if (complaint.getStatus() != ComplaintStatus.RESOLVED) {
            throw new BadRequestException("Feedback can only be submitted after the complaint is RESOLVED");
        }
        if (feedbackRepository.existsByComplaintId(complaintId)) {
            throw new BadRequestException("Feedback has already been submitted for this complaint");
        }

        Feedback feedback = new Feedback();
        feedback.setComplaint(complaint);
        feedback.setCitizen(complaint.getCitizen());
        feedback.setRating(request.rating());
        feedback.setComments(request.comments() != null ? request.comments().trim() : null);
        return complaintMapper.toFeedbackResponse(feedbackRepository.save(feedback));
    }

    @Transactional(readOnly = true)
    public Page<FeedbackResponse> getCitizenFeedbackHistory(Long citizenUserId, Pageable pageable) {
        CitizenProfile citizen = citizenProfileRepository.findByUserId(citizenUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Citizen profile not found"));
        return feedbackRepository.findByCitizenIdOrderByCreatedAtDesc(citizen.getId(), pageable)
                .map(complaintMapper::toFeedbackResponse);
    }

    @Transactional(readOnly = true)
    public Page<ComplaintResponse> getAllComplaintsFiltered(
            ComplaintStatus status,
            Long categoryId,
            String area,
            LocalDate fromDate,
            LocalDate toDate,
            Pageable pageable
    ) {
        Specification<Complaint> spec = (root, q, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }
            if (area != null && !area.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("location").get("areaName")), "%" + area.trim().toLowerCase() + "%"));
            }
            if (fromDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), fromDate.atStartOfDay()));
            }
            if (toDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("createdAt"), toDate.plusDays(1).atStartOfDay()));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Pageable sorted = pageable.getSort().isSorted()
                ? pageable
                : PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), Sort.by(Sort.Direction.DESC, "priorityScore", "createdAt"));

        return complaintRepository.findAll(spec, sorted).map(complaintMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public ComplaintResponse getComplaintById(Long complaintId) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));
        return complaintMapper.toResponse(complaint);
    }

    @Transactional
    public ComplaintResponse verifyOrRejectComplaint(Long complaintId, VerifyComplaintRequest request) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));

        if (complaint.getStatus() != ComplaintStatus.SUBMITTED) {
            throw new BadRequestException("Only SUBMITTED complaints can be verified or rejected");
        }

        if (request.approved()) {
            complaint.setStatus(ComplaintStatus.VERIFIED);
            priorityService.calculateAndApplyPriority(complaint);
            notificationService.notifyUser(
                    complaint.getCitizen().getUser(),
                    "Complaint Verified",
                    "Your complaint " + complaint.getTicketNumber() + " has been verified by municipal authorities.",
                    NotificationType.COMPLAINT_VERIFIED,
                    complaint.getId()
            );
        } else {
            if (request.rejectionReason() == null || request.rejectionReason().isBlank()) {
                throw new BadRequestException("Rejection reason is required when rejecting a complaint");
            }
            complaint.setStatus(ComplaintStatus.REJECTED);
            complaint.setRejectionReason(request.rejectionReason().trim());
            notificationService.notifyUser(
                    complaint.getCitizen().getUser(),
                    "Complaint Rejected",
                    "Your complaint " + complaint.getTicketNumber() + " was rejected. Reason: " + request.rejectionReason().trim(),
                    NotificationType.COMPLAINT_VERIFIED,
                    complaint.getId()
            );
        }

        return complaintMapper.toResponse(complaintRepository.save(complaint));
    }

    @Transactional
    public ComplaintResponse overridePriority(Long complaintId, Long adminUserId, OverridePriorityRequest request) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));
        User admin = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found"));

        priorityService.overridePriority(complaint, admin, request.newScore(), request.reason());
        return complaintMapper.toResponse(complaintRepository.save(complaint));
    }

    @Transactional(readOnly = true)
    public List<PriorityAuditResponse> getPriorityAudits(Long complaintId) {
        return priorityService.getAuditHistory(complaintId).stream()
                .map(a -> new PriorityAuditResponse(
                        a.getId(),
                        a.getAdminUser().getFullName(),
                        a.getPreviousScore(),
                        a.getNewScore(),
                        a.getPreviousLevel(),
                        a.getNewLevel(),
                        a.getReason(),
                        a.getOverriddenAt()
                ))
                .toList();
    }
}
