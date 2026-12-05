package com.watermanagement.backend.controller;

import com.watermanagement.backend.entity.WaterMeter;
import com.watermanagement.backend.service.WaterMeterService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/water-meters")
@CrossOrigin(origins = "http://localhost:5173")
public class WaterMeterController {

    private final WaterMeterService service;

    public WaterMeterController(WaterMeterService service) {
        this.service = service;
    }

    @PostMapping
    public WaterMeter createMeter(@RequestBody WaterMeter waterMeter) {
        return service.saveMeter(waterMeter);
    }

    @GetMapping
    public List<WaterMeter> getAllMeters() {
        return service.getAllMeters();
    }

    @GetMapping("/{id}")
    public WaterMeter getMeterById(@PathVariable Long id) {
        return service.getMeterById(id);
    }

    @PutMapping("/{id}")
    public WaterMeter updateMeter(@PathVariable Long id, @RequestBody WaterMeter waterMeter) {
        return service.updateMeter(id, waterMeter);
    }

    @DeleteMapping("/{id}")
    public String deleteMeter(@PathVariable Long id) {
        service.deleteMeter(id);
        return "Water Meter deleted successfully";
    }
}
