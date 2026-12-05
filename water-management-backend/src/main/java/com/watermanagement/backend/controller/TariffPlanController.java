package com.watermanagement.backend.controller;

import com.watermanagement.backend.dto.TariffPlanRequest;
import com.watermanagement.backend.dto.TariffPlanResponse;
import com.watermanagement.backend.service.TariffPlanService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tariff-plans")
@CrossOrigin(origins = "http://localhost:5173")
public class TariffPlanController {

    private final TariffPlanService tariffPlanService;

    public TariffPlanController(TariffPlanService tariffPlanService) {
        this.tariffPlanService = tariffPlanService;
    }

    @PostMapping
    public TariffPlanResponse createTariff(@Valid @RequestBody TariffPlanRequest request) {
        return tariffPlanService.createTariff(request);
    }

    @GetMapping
    public List<TariffPlanResponse> getAllTariffs() {
        return tariffPlanService.getAllTariffs();
    }

    @GetMapping("/apartment/{apartmentId}")
    public List<TariffPlanResponse> getTariffsByApartment(@PathVariable Long apartmentId) {
        return tariffPlanService.getTariffsByApartment(apartmentId);
    }

    @GetMapping("/{id}")
    public TariffPlanResponse getTariffById(@PathVariable Long id) {
        return tariffPlanService.getTariffById(id);
    }

    @PutMapping("/{id}")
    public TariffPlanResponse updateTariff(@PathVariable Long id, @Valid @RequestBody TariffPlanRequest request) {
        return tariffPlanService.updateTariff(id, request);
    }

    @DeleteMapping("/{id}")
    public String deleteTariff(@PathVariable Long id) {
        tariffPlanService.deleteTariff(id);
        return "Tariff Plan Deleted Successfully";
    }
}