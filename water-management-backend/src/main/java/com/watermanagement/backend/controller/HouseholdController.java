package com.watermanagement.backend.controller;

import com.watermanagement.backend.entity.Household;
import com.watermanagement.backend.service.HouseholdService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/households")
@CrossOrigin(origins = "http://localhost:5173")
public class HouseholdController {

    private final HouseholdService householdService;

    public HouseholdController(HouseholdService householdService) {
        this.householdService = householdService;
    }

    @PostMapping
    public Household create(@Valid @RequestBody Household household) {
        return householdService.saveHousehold(household);
    }

    @GetMapping
    public List<Household> getAll() {
        return householdService.getAllHouseholds();
    }

    @GetMapping("/{id}")
    public Household getById(@PathVariable Long id) {
        return householdService.getHouseholdById(id);
    }

    @PutMapping("/{id}")
    public Household update(@PathVariable Long id,
                            @Valid @RequestBody Household household) {
        return householdService.updateHousehold(id, household);
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable Long id) {
        householdService.deleteHousehold(id);
        return "Household Deleted Successfully";
    }

    @PutMapping("/{householdId}/assign-resident/{userId}")
    public Household assignResident(
            @PathVariable Long householdId,
            @PathVariable Long userId) {

        return householdService.assignResident(householdId, userId);
    }

    @PutMapping("/{householdId}/configure-meter")
    public Household configureWaterMeter(
            @PathVariable Long householdId,
            @RequestParam String meterNumber) {

        return householdService.configureWaterMeter(householdId, meterNumber);
    }
}