package com.watermanagement.backend.controller;

import com.watermanagement.backend.dto.InvoiceResponse;
import com.watermanagement.backend.service.InvoiceService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/invoices")
@CrossOrigin(origins = "http://localhost:5173")
public class InvoiceController {

    private final InvoiceService invoiceService;

    public InvoiceController(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    @GetMapping
    public List<InvoiceResponse> getAllInvoices() {
        return invoiceService.getAllInvoices();
    }

    @GetMapping("/cycle/{billingCycleId}")
    public List<InvoiceResponse> getInvoicesByBillingCycle(@PathVariable Long billingCycleId) {
        return invoiceService.getInvoicesByBillingCycle(billingCycleId);
    }

    @GetMapping("/household/{householdId}")
    public List<InvoiceResponse> getInvoicesByHousehold(@PathVariable Long householdId) {
        return invoiceService.getInvoicesByHousehold(householdId);
    }

    @GetMapping("/resident/{residentId}")
    public List<InvoiceResponse> getInvoicesByResident(@PathVariable Long residentId) {
        return invoiceService.getInvoicesByResident(residentId);
    }

    @GetMapping("/{id}")
    public InvoiceResponse getInvoiceById(@PathVariable Long id) {
        return invoiceService.getInvoiceById(id);
    }

    @PutMapping("/{id}/pay")
    public InvoiceResponse markAsPaid(@PathVariable Long id) {
        return invoiceService.markAsPaid(id);
    }
}
