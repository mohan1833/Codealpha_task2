package com.watermanagement.backend.service;

import com.watermanagement.backend.dto.BillRequest;
import com.watermanagement.backend.dto.BillResponse;

import java.util.List;

public interface BillService {

    BillResponse generateBill(BillRequest request);

    List<BillResponse> getAllBills();

    BillResponse getBill(Long id);

    List<BillResponse> getBillsByResidence(Long residenceId);

}