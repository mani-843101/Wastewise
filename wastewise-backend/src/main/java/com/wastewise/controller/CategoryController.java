package com.wastewise.controller;

import com.wastewise.dto.response.WasteCategoryResponse;
import com.wastewise.repository.WasteCategoryRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final WasteCategoryRepository categoryRepository;

    public CategoryController(WasteCategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @GetMapping
    public ResponseEntity<List<WasteCategoryResponse>> getActiveCategories() {
        List<WasteCategoryResponse> categories = categoryRepository.findByActiveTrueOrderByNameAsc()
                .stream()
                .map(c -> new WasteCategoryResponse(c.getId(), c.getName(), c.getDescription(), c.getBaseHealthRiskScore()))
                .toList();
        return ResponseEntity.ok(categories);
    }
}
