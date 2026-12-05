package com.watermanagement.backend.service.impl;

import com.watermanagement.backend.dto.BulkWaterPurchaseRequest;
import com.watermanagement.backend.dto.BulkWaterPurchaseResponse;
import com.watermanagement.backend.entity.BulkWaterPurchase;
import com.watermanagement.backend.entity.Role;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.entity.Apartment;
import com.watermanagement.backend.repository.ApartmentRepository;
import com.watermanagement.backend.repository.BulkWaterPurchaseRepository;
import com.watermanagement.backend.security.SecurityUtils;
import com.watermanagement.backend.service.BulkWaterPurchaseService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BulkWaterPurchaseServiceImpl implements BulkWaterPurchaseService {

    private final BulkWaterPurchaseRepository bulkWaterPurchaseRepository;
    private final ApartmentRepository apartmentRepository;
    private final SecurityUtils securityUtils;

    public BulkWaterPurchaseServiceImpl(BulkWaterPurchaseRepository bulkWaterPurchaseRepository,
                                         ApartmentRepository apartmentRepository,
                                         SecurityUtils securityUtils) {
        this.bulkWaterPurchaseRepository = bulkWaterPurchaseRepository;
        this.apartmentRepository = apartmentRepository;
        this.securityUtils = securityUtils;
    }

    @Override
    public BulkWaterPurchaseResponse createPurchase(BulkWaterPurchaseRequest request) {
        BulkWaterPurchase purchase = new BulkWaterPurchase();
        mapRequestToEntity(request, purchase);

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getCommunityName() != null && !currentUser.getCommunityName().trim().isEmpty()) {
            purchase.setCommunityName(currentUser.getCommunityName());
        } else if ((purchase.getCommunityName() == null || purchase.getCommunityName().trim().isEmpty()) && request.getCommunityName() != null) {
            purchase.setCommunityName(request.getCommunityName());
        } else if ((purchase.getCommunityName() == null || purchase.getCommunityName().trim().isEmpty()) && request.getApartmentId() != null) {
            Apartment apartment = apartmentRepository.findById(request.getApartmentId()).orElse(null);
            if (apartment != null && apartment.getApartmentName() != null) {
                purchase.setCommunityName(apartment.getApartmentName());
            }
        }

        if (purchase.getCommunityName() == null || purchase.getCommunityName().trim().isEmpty()) {
            purchase.setCommunityName("DEFAULT_COMMUNITY");
        }

        purchase = bulkWaterPurchaseRepository.save(purchase);
        return mapToResponse(purchase);
    }

    @Override
    public List<BulkWaterPurchaseResponse> getAllPurchases() {
        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && !comm.trim().isEmpty()) {
                String trimmedComm = comm.trim();
                List<BulkWaterPurchase> list = bulkWaterPurchaseRepository.findByCommunityNameIgnoreCase(trimmedComm);
                if (list.isEmpty()) {
                    list = bulkWaterPurchaseRepository.findByCommunityName(comm);
                }
                if (list.isEmpty()) {
                    list = bulkWaterPurchaseRepository.findAll().stream()
                            .filter(b -> b.getCommunityName() != null && (trimmedComm.equalsIgnoreCase(b.getCommunityName()) || "DEFAULT_COMMUNITY".equalsIgnoreCase(b.getCommunityName())))
                            .collect(Collectors.toList());
                }
                return list.stream().map(this::mapToResponse).collect(Collectors.toList());
            }
        }

        return bulkWaterPurchaseRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<BulkWaterPurchaseResponse> getPurchasesByApartment(Long apartmentId) {
        return bulkWaterPurchaseRepository.findByApartmentId(apartmentId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<BulkWaterPurchaseResponse> getPurchasesByBillingCycle(Long billingCycleId) {
        return bulkWaterPurchaseRepository.findByBillingCycleId(billingCycleId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public BulkWaterPurchaseResponse getPurchaseById(Long id) {
        BulkWaterPurchase purchase = bulkWaterPurchaseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bulk Water Purchase not found with ID: " + id));

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && purchase.getCommunityName() != null && !comm.equalsIgnoreCase(purchase.getCommunityName())) {
                throw new RuntimeException("Unauthorized to access this record.");
            }
        }

        return mapToResponse(purchase);
    }

    @Override
    public BulkWaterPurchaseResponse updatePurchase(Long id, BulkWaterPurchaseRequest request) {
        BulkWaterPurchase purchase = bulkWaterPurchaseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bulk Water Purchase not found with ID: " + id));

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && purchase.getCommunityName() != null && !comm.equalsIgnoreCase(purchase.getCommunityName())) {
                throw new RuntimeException("Unauthorized to access this record.");
            }
        }

        mapRequestToEntity(request, purchase);
        purchase = bulkWaterPurchaseRepository.save(purchase);
        return mapToResponse(purchase);
    }

    @Override
    public void deletePurchase(Long id) {
        getPurchaseById(id); // check ownership
        bulkWaterPurchaseRepository.deleteById(id);
    }

    private void mapRequestToEntity(BulkWaterPurchaseRequest request, BulkWaterPurchase purchase) {
        purchase.setApartmentId(request.getApartmentId() != null ? request.getApartmentId() : 1L);
        purchase.setBillingCycleId(request.getBillingCycleId());
        purchase.setVendorName(request.getVendorName());
        purchase.setQuantityLitres(request.getQuantityLitres());
        purchase.setTotalCost(request.getTotalCost());
        purchase.setPurchaseDate(request.getPurchaseDate() != null ? request.getPurchaseDate() : java.time.LocalDate.now());
        String invNo = request.getInvoiceNumber();
        if (invNo == null || invNo.trim().isEmpty()) {
            invNo = "BULK-" + System.currentTimeMillis();
        }
        purchase.setInvoiceNumber(invNo);
        if (request.getPaymentStatus() != null && !request.getPaymentStatus().trim().isEmpty()) {
            purchase.setPaymentStatus(request.getPaymentStatus());
        }
        if (request.getPaymentMethod() != null && !request.getPaymentMethod().trim().isEmpty()) {
            purchase.setPaymentMethod(request.getPaymentMethod());
        }
        purchase.setRemarks(request.getRemarks());
        purchase.calculateCostPerKL();

        User currentUser = securityUtils.getAuthenticatedUser();
        if (request.getCommunityName() != null && !request.getCommunityName().trim().isEmpty()) {
            purchase.setCommunityName(request.getCommunityName());
        } else if (purchase.getCommunityName() == null && currentUser != null && currentUser.getCommunityName() != null) {
            purchase.setCommunityName(currentUser.getCommunityName());
        }
    }

    private BulkWaterPurchaseResponse mapToResponse(BulkWaterPurchase purchase) {
        return new BulkWaterPurchaseResponse(
                purchase.getId(),
                purchase.getApartmentId(),
                purchase.getCommunityName(),
                purchase.getBillingCycleId(),
                purchase.getVendorName(),
                purchase.getQuantityLitres(),
                purchase.getTotalCost(),
                purchase.getCostPerKL(),
                purchase.getPurchaseDate(),
                purchase.getInvoiceNumber(),
                purchase.getPaymentStatus(),
                purchase.getPaymentMethod(),
                purchase.getRemarks(),
                purchase.getCreatedAt()
        );
    }
}
