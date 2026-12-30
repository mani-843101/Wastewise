package com.wastewise.repository;

import com.wastewise.entity.WasteCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WasteCategoryRepository extends JpaRepository<WasteCategory, Long> {
    List<WasteCategory> findByActiveTrueOrderByNameAsc();
    Optional<WasteCategory> findByNameIgnoreCase(String name);
}
