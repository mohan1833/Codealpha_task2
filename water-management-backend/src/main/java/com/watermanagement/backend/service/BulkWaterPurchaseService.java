package com.watermanagement.backend.service;

import com.watermanagement.backend.dto.BulkWaterPurchaseRequest;
import com.watermanagement.backend.dto.BulkWaterPurchaseResponse;

import java.util.List;

public interface BulkWaterPurchaseService {

    BulkWaterPurchaseResponse createPurchase(BulkWaterPurchaseRequest request);

    List<BulkWaterPurchaseResponse> getAllPurchases();

    List<BulkWaterPurchaseResponse> getPurchasesByApartment(Long apartmentId);

    List<BulkWaterPurchaseResponse> getPurchasesByBillingCycle(Long billingCycleId);

    BulkWaterPurchaseResponse getPurchaseById(Long id);

    BulkWaterPurchaseResponse updatePurchase(Long id, BulkWaterPurchaseRequest request);

    void deletePurchase(Long id);
}
