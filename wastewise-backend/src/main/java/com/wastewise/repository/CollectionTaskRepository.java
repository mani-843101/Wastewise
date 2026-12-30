package com.wastewise.repository;

import com.wastewise.entity.CollectionTask;
import com.wastewise.entity.enums.TaskStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface CollectionTaskRepository extends JpaRepository<CollectionTask, Long> {
    Optional<CollectionTask> findByComplaintId(Long complaintId);
    Page<CollectionTask> findByWorkerIdOrderByAssignedAtDesc(Long workerId, Pageable pageable);
    Page<CollectionTask> findByWorkerIdAndStatusOrderByAssignedAtDesc(Long workerId, TaskStatus status, Pageable pageable);
    long countByWorkerId(Long workerId);
    long countByWorkerIdAndStatus(Long workerId, TaskStatus status);
    long countByStatusIn(List<TaskStatus> statuses);

    @Query("SELECT t.worker.user.fullName, COUNT(t) FROM CollectionTask t WHERE t.status = 'COMPLETED' GROUP BY t.worker.id, t.worker.user.fullName")
    List<Object[]> countCompletedTasksPerWorker();
}
