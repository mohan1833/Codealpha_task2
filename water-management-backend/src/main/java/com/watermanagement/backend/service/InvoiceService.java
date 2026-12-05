package com.watermanagement.backend.service;

import com.watermanagement.backend.dto.InvoiceResponse;

import java.util.List;

public interface InvoiceService {

    List<InvoiceResponse> generateInvoicesForBillingCycle(Long billingCycleId);

    List<InvoiceResponse> getInvoicesByBillingCycle(Long billingCycleId);

    List<InvoiceResponse> getInvoicesByHousehold(Long householdId);

    List<InvoiceResponse> getInvoicesByResident(Long residentId);

    List<InvoiceResponse> getAllInvoices();

    InvoiceResponse getInvoiceById(Long id);

    InvoiceResponse markAsPaid(Long id);
}
