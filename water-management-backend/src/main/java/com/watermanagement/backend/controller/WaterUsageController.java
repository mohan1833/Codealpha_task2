package com.watermanagement.backend.controller;

import com.watermanagement.backend.entity.WaterUsageLog;
import com.watermanagement.backend.service.WaterUsageService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/water-usage")
@CrossOrigin(origins = "http://localhost:5173")
public class WaterUsageController {

    private final WaterUsageService service;

    public WaterUsageController(WaterUsageService service) {
        this.service = service;
    }

    @PostMapping
    public WaterUsageLog addReading(@RequestBody WaterUsageLog log) {
        return service.saveReading(log);
    }

    @GetMapping
    public List<WaterUsageLog> getAll() {
        return service.getAllReadings();
    }

    @GetMapping("/{id}")
    public WaterUsageLog getById(@PathVariable Long id) {
        return service.getReading(id);
    }

    @GetMapping("/household/{householdId}")
    public List<WaterUsageLog> getByHousehold(@PathVariable Long householdId) {
        return service.getHouseholdReadings(householdId);
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable Long id) {

        service.deleteReading(id);

        return "Reading deleted successfully";
    }
}