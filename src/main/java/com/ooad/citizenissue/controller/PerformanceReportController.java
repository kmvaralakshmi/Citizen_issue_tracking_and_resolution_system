package com.ooad.citizenissue.controller;

import com.ooad.citizenissue.dto.GeneratePerformanceReportRequest;
import com.ooad.citizenissue.dto.PerformanceReportResponse;
import com.ooad.citizenissue.service.PerformanceReportService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
public class PerformanceReportController {

    private final PerformanceReportService performanceReportService;

    public PerformanceReportController(PerformanceReportService performanceReportService) {
        this.performanceReportService = performanceReportService;
    }

    @PostMapping
    public ResponseEntity<PerformanceReportResponse> generateReport(
            @Valid @RequestBody GeneratePerformanceReportRequest request) {
        return ResponseEntity.ok(performanceReportService.generateReport(request));
    }

    @GetMapping
    public ResponseEntity<List<PerformanceReportResponse>> getReportsByDepartment(
            @RequestParam Long departmentId,
            @RequestParam Long requesterUserId) {
        return ResponseEntity.ok(performanceReportService.getReportsByDepartment(departmentId, requesterUserId));
    }
}
