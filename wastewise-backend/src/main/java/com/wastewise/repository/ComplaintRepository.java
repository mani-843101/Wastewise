package com.wastewise.repository;

import com.wastewise.entity.Complaint;
import com.wastewise.entity.enums.ComplaintStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ComplaintRepository extends JpaRepository<Complaint, Long>, JpaSpecificationExecutor<Complaint> {
    Optional<Complaint> findByTicketNumber(String ticketNumber);
    Page<Complaint> findByCitizenIdOrderByCreatedAtDesc(Long citizenId, Pageable pageable);
    long countByCitizenId(Long citizenId);
    long countByCitizenIdAndStatus(Long citizenId, ComplaintStatus status);
    long countByStatus(ComplaintStatus status);

    @Query("SELECT c.category.name, COUNT(c) FROM Complaint c GROUP BY c.category.name")
    List<Object[]> countGroupByCategory();

    @Query("SELECT c.status, COUNT(c) FROM Complaint c GROUP BY c.status")
    List<Object[]> countGroupByStatus();

    @Query("SELECT c.location.areaName, COUNT(c) FROM Complaint c GROUP BY c.location.areaName ORDER BY COUNT(c) DESC")
    List<Object[]> countGroupByArea();

    @Query("SELECT FUNCTION('DATE_FORMAT', c.createdAt, '%Y-%m'), COUNT(c) FROM Complaint c GROUP BY FUNCTION('DATE_FORMAT', c.createdAt, '%Y-%m') ORDER BY FUNCTION('DATE_FORMAT', c.createdAt, '%Y-%m')")
    List<Object[]> countGroupByMonth();

    @Query("SELECT c FROM Complaint c WHERE c.citizen.id = :citizenId AND (LOWER(c.title) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(c.ticketNumber) LIKE LOWER(CONCAT('%', :q, '%')))")
    Page<Complaint> searchByCitizen(@Param("citizenId") Long citizenId, @Param("q") String query, Pageable pageable);
}
