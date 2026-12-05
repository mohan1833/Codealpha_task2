package com.watermanagement.backend.service;

import com.watermanagement.backend.dto.BillingCycleRequest;
import com.watermanagement.backend.dto.BillingCycleResponse;
import com.watermanagement.backend.dto.InvoiceResponse;

import java.util.List;

public interface BillingCycleService {

    BillingCycleResponse openBillingCycle(BillingCycleRequest request);

    List<InvoiceResponse> finalizeBillingCycle(Long cycleId);

    BillingCycleResponse archiveBillingCycle(Long cycleId);

    BillingCycleResponse getBillingCycleById(Long id);

    List<BillingCycleResponse> getAllBillingCycles();

    List<BillingCycleResponse> getBillingCyclesByApartment(Long apartmentId);
}
