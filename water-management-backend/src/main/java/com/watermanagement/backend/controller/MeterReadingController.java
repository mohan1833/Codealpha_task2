package com.watermanagement.backend.controller;

import com.watermanagement.backend.entity.MeterReading;
import com.watermanagement.backend.service.MeterReadingService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/meter-readings")
@CrossOrigin(origins = "http://localhost:5173")
public class MeterReadingController {

    private final MeterReadingService service;

    public MeterReadingController(MeterReadingService service) {
        this.service = service;
    }

    // Create a new meter reading
    @PostMapping
    public MeterReading createReading(@RequestBody MeterReading meterReading) {
        return service.saveReading(meterReading);
    }

    // Get all meter readings
    @GetMapping
    public List<MeterReading> getAllReadings() {
        return service.getAllReadings();
    }

    // Get meter reading by ID
    @GetMapping("/{id}")
    public MeterReading getReadingById(@PathVariable Long id) {
        return service.getReadingById(id);
    }

    // Update meter reading
    @PutMapping("/{id}")
    public MeterReading updateReading(@PathVariable Long id,
                                      @RequestBody MeterReading meterReading) {
        return service.updateReading(id, meterReading);
    }

    // Delete meter reading
    @DeleteMapping("/{id}")
    public String deleteReading(@PathVariable Long id) {
        service.deleteReading(id);
        return "Meter Reading deleted successfully.";
    }
}