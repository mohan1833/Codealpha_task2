package com.watermanagement.backend.service.impl;

import com.watermanagement.backend.dto.BillingCycleRequest;
import com.watermanagement.backend.dto.BillingCycleResponse;
import com.watermanagement.backend.dto.InvoiceResponse;
import com.watermanagement.backend.entity.BillingCycle;
import com.watermanagement.backend.entity.Role;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.repository.BillingCycleRepository;
import com.watermanagement.backend.security.SecurityUtils;
import com.watermanagement.backend.service.BillingCycleService;
import com.watermanagement.backend.service.InvoiceService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BillingCycleServiceImpl implements BillingCycleService {

    private final BillingCycleRepository billingCycleRepository;
    private final InvoiceService invoiceService;
    private final SecurityUtils securityUtils;

    public BillingCycleServiceImpl(BillingCycleRepository billingCycleRepository,
                                   InvoiceService invoiceService,
                                   SecurityUtils securityUtils) {
        this.billingCycleRepository = billingCycleRepository;
        this.invoiceService = invoiceService;
        this.securityUtils = securityUtils;
    }

    @Override
    public BillingCycleResponse openBillingCycle(BillingCycleRequest request) {
        User currentUser = securityUtils.getAuthenticatedUser();

        BillingCycle cycle = new BillingCycle();
        cycle.setCycleName(request.getCycleName());
        cycle.setStartDate(request.getStartDate());
        cycle.setEndDate(request.getEndDate());
        cycle.setApartmentId(request.getApartmentId());
        cycle.setStatus("OPEN");
        cycle.setBillGenerated(false);
        cycle.setTotalProcurementCost(0.0);
        cycle.setTotalConsumption(0.0);
        cycle.setGeneratedBillsCount(0);

        if (currentUser != null && currentUser.getCommunityName() != null) {
            cycle.setCommunityName(currentUser.getCommunityName());
        }

        cycle = billingCycleRepository.save(cycle);
        return mapToResponse(cycle);
    }

    @Override
    public List<InvoiceResponse> finalizeBillingCycle(Long cycleId) {
        getBillingCycleById(cycleId); // ownership check
        return invoiceService.generateInvoicesForBillingCycle(cycleId);
    }

    @Override
    public BillingCycleResponse archiveBillingCycle(Long cycleId) {
        BillingCycle cycle = billingCycleRepository.findById(cycleId)
                .orElseThrow(() -> new RuntimeException("Billing Cycle not found with ID: " + cycleId));

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && cycle.getCommunityName() != null && !comm.equalsIgnoreCase(cycle.getCommunityName())) {
                throw new RuntimeException("Unauthorized to access this record.");
            }
        }

        cycle.setStatus("ARCHIVED");
        cycle = billingCycleRepository.save(cycle);
        return mapToResponse(cycle);
    }

    @Override
    public BillingCycleResponse getBillingCycleById(Long id) {
        BillingCycle cycle = billingCycleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Billing Cycle not found with ID: " + id));

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && cycle.getCommunityName() != null && !comm.equalsIgnoreCase(cycle.getCommunityName())) {
                throw new RuntimeException("Unauthorized to access this record.");
            }
        }

        return mapToResponse(cycle);
    }

    @Override
    public List<BillingCycleResponse> getAllBillingCycles() {
        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && !comm.trim().isEmpty()) {
                return billingCycleRepository.findByCommunityNameOrderByIdDesc(comm)
                        .stream()
                        .map(this::mapToResponse)
                        .collect(Collectors.toList());
            }
            return java.util.Collections.emptyList();
        }

        return billingCycleRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<BillingCycleResponse> getBillingCyclesByApartment(Long apartmentId) {
        return billingCycleRepository.findByApartmentIdOrderByIdDesc(apartmentId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private BillingCycleResponse mapToResponse(BillingCycle cycle) {
        return new BillingCycleResponse(
                cycle.getId(),
                cycle.getCycleName(),
                cycle.getStartDate(),
                cycle.getEndDate(),
                cycle.getBillGenerated(),
                cycle.getStatus(),
                cycle.getTotalProcurementCost(),
                cycle.getTotalConsumption(),
                cycle.getGeneratedBillsCount(),
                cycle.getApartmentId(),
                cycle.getCommunityName(),
                cycle.getCreatedAt()
        );
    }
}
