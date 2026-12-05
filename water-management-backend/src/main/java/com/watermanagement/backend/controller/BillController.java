package com.watermanagement.backend.controller;

import com.watermanagement.backend.dto.BillRequest;
import com.watermanagement.backend.dto.BillResponse;
import com.watermanagement.backend.service.BillService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bills")
@CrossOrigin(origins = "http://localhost:5173")
public class BillController {

    private final BillService billService;

    public BillController(BillService billService) {
        this.billService = billService;
    }

    @PostMapping("/generate")
    public BillResponse generateBill(@Valid @RequestBody BillRequest request) {
        return billService.generateBill(request);
    }

    @GetMapping
    public List<BillResponse> getAllBills() {
        return billService.getAllBills();
    }

    @GetMapping("/{id}")
    public BillResponse getBill(@PathVariable Long id) {
        return billService.getBill(id);
    }

    @GetMapping("/residence/{residenceId}")
    public List<BillResponse> getBillsByResidence(@PathVariable Long residenceId) {
        return billService.getBillsByResidence(residenceId);
    }
}