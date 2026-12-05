package com.watermanagement.backend.controller;

import com.watermanagement.backend.entity.Residence;
import com.watermanagement.backend.service.ResidenceService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/residences")
@CrossOrigin(origins = "http://localhost:5173")
public class ResidenceController {

    private final ResidenceService service;

    public ResidenceController(ResidenceService service) {
        this.service = service;
    }

    // Add Residence
    @PostMapping
    public Residence addResidence(@RequestBody Residence residence) {
        return service.saveResidence(residence);
    }

    // Get All Residences
    @GetMapping
    public List<Residence> getAllResidences() {
        return service.getAllResidences();
    }

    // Get Residence By ID
    @GetMapping("/{id}")
    public Residence getResidenceById(@PathVariable Long id) {
        return service.getResidenceById(id);
    }

    // Update Residence
    @PutMapping("/{id}")
    public Residence updateResidence(
            @PathVariable Long id,
            @RequestBody Residence residence) {
        return service.updateResidence(id, residence);
    }

    // Delete Residence
    @DeleteMapping("/{id}")
    public void deleteResidence(@PathVariable Long id) {
        service.deleteResidence(id);
    }
}