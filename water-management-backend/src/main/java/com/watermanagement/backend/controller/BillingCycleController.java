package com.watermanagement.backend.controller;

import com.watermanagement.backend.dto.BillingCycleRequest;
import com.watermanagement.backend.dto.BillingCycleResponse;
import com.watermanagement.backend.dto.InvoiceResponse;
import com.watermanagement.backend.service.BillingCycleService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/billing-cycles")
@CrossOrigin(origins = "http://localhost:5173")
public class BillingCycleController {

    private final BillingCycleService billingCycleService;

    public BillingCycleController(BillingCycleService billingCycleService) {
        this.billingCycleService = billingCycleService;
    }

    @PostMapping("/open")
    public BillingCycleResponse openBillingCycle(@Valid @RequestBody BillingCycleRequest request) {
        return billingCycleService.openBillingCycle(request);
    }

    @PostMapping("/{id}/finalize")
    public List<InvoiceResponse> finalizeBillingCycle(@PathVariable Long id) {
        return billingCycleService.finalizeBillingCycle(id);
    }

    @PostMapping("/{id}/archive")
    public BillingCycleResponse archiveBillingCycle(@PathVariable Long id) {
        return billingCycleService.archiveBillingCycle(id);
    }

    @GetMapping
    public List<BillingCycleResponse> getAllBillingCycles() {
        return billingCycleService.getAllBillingCycles();
    }

    @GetMapping("/apartment/{apartmentId}")
    public List<BillingCycleResponse> getBillingCyclesByApartment(@PathVariable Long apartmentId) {
        return billingCycleService.getBillingCyclesByApartment(apartmentId);
    }

    @GetMapping("/{id}")
    public BillingCycleResponse getBillingCycleById(@PathVariable Long id) {
        return billingCycleService.getBillingCycleById(id);
    }
}
