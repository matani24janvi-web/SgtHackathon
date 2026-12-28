package com.sgt.easycare.controller;

import com.sgt.easycare.service.LabTrendService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/patients/{patientId}/lab-trends")
public class LabTrendController {
    @Autowired
    LabTrendService labTrendService;

    // Cheat: Trend chart sends metric/date filters here; the service will return confirmed lab values in date order.
    @GetMapping
    public ResponseEntity<?> getTrends(@PathVariable String patientId,
                                                          @RequestParam(required = false) String metric,
                                                          @RequestParam(required = false) String from,
                                                          @RequestParam(required = false) String to) {
        return ResponseEntity.ok(labTrendService.getTrends(patientId, metric, from, to));
    }
}
