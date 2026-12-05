package com.watermanagement.backend.controller;

import com.watermanagement.backend.dto.BulkWaterPurchaseRequest;
import com.watermanagement.backend.dto.BulkWaterPurchaseResponse;
import com.watermanagement.backend.service.BulkWaterPurchaseService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bulk-water-purchases")
@CrossOrigin(origins = "http://localhost:5173")
public class BulkWaterPurchaseController {

    private final BulkWaterPurchaseService bulkWaterPurchaseService;

    public BulkWaterPurchaseController(BulkWaterPurchaseService bulkWaterPurchaseService) {
        this.bulkWaterPurchaseService = bulkWaterPurchaseService;
    }

    @PostMapping
    public BulkWaterPurchaseResponse createPurchase(@Valid @RequestBody BulkWaterPurchaseRequest request) {
        return bulkWaterPurchaseService.createPurchase(request);
    }

    @GetMapping
    public List<BulkWaterPurchaseResponse> getAllPurchases() {
        return bulkWaterPurchaseService.getAllPurchases();
    }

    @GetMapping("/apartment/{apartmentId}")
    public List<BulkWaterPurchaseResponse> getPurchasesByApartment(@PathVariable Long apartmentId) {
        return bulkWaterPurchaseService.getPurchasesByApartment(apartmentId);
    }

    @GetMapping("/cycle/{billingCycleId}")
    public List<BulkWaterPurchaseResponse> getPurchasesByBillingCycle(@PathVariable Long billingCycleId) {
        return bulkWaterPurchaseService.getPurchasesByBillingCycle(billingCycleId);
    }

    @GetMapping("/{id}")
    public BulkWaterPurchaseResponse getPurchaseById(@PathVariable Long id) {
        return bulkWaterPurchaseService.getPurchaseById(id);
    }

    @PutMapping("/{id}")
    public BulkWaterPurchaseResponse updatePurchase(@PathVariable Long id, @Valid @RequestBody BulkWaterPurchaseRequest request) {
        return bulkWaterPurchaseService.updatePurchase(id, request);
    }

    @DeleteMapping("/{id}")
    public String deletePurchase(@PathVariable Long id) {
        bulkWaterPurchaseService.deletePurchase(id);
        return "Bulk Water Purchase record deleted successfully";
    }
}
