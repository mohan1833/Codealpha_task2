package com.watermanagement.backend.service.impl;

import com.watermanagement.backend.dto.TariffPlanRequest;
import com.watermanagement.backend.dto.TariffPlanResponse;
import com.watermanagement.backend.dto.TariffTierDto;
import com.watermanagement.backend.entity.Role;
import com.watermanagement.backend.entity.TariffPlan;
import com.watermanagement.backend.entity.TariffTier;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.repository.TariffPlanRepository;
import com.watermanagement.backend.security.SecurityUtils;
import com.watermanagement.backend.service.TariffPlanService;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TariffPlanServiceImpl implements TariffPlanService {

    private final TariffPlanRepository tariffPlanRepository;
    private final SecurityUtils securityUtils;

    public TariffPlanServiceImpl(TariffPlanRepository tariffPlanRepository, SecurityUtils securityUtils) {
        this.tariffPlanRepository = tariffPlanRepository;
        this.securityUtils = securityUtils;
    }

    @Override
    public TariffPlanResponse createTariff(TariffPlanRequest request) {
        TariffPlan tariff = new TariffPlan();
        updateTariffFields(tariff, request);

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getCommunityName() != null && !currentUser.getCommunityName().trim().isEmpty()) {
            tariff.setCommunityName(currentUser.getCommunityName());
        }

        if (Boolean.TRUE.equals(tariff.getIsActive()) && tariff.getCommunityName() != null) {
            deactivateOtherCommunityTariffs(tariff.getCommunityName(), null);
        }

        tariff = tariffPlanRepository.save(tariff);
        return mapToResponse(tariff);
    }

    @Override
    public List<TariffPlanResponse> getAllTariffs() {
        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && !comm.trim().isEmpty()) {
                return tariffPlanRepository.findByCommunityName(comm)
                        .stream()
                        .map(this::mapToResponse)
                        .collect(Collectors.toList());
            }
            return java.util.Collections.emptyList();
        }

        return tariffPlanRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<TariffPlanResponse> getTariffsByApartment(Long apartmentId) {
        return tariffPlanRepository.findByApartmentId(apartmentId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public TariffPlanResponse getTariffById(Long id) {
        TariffPlan tariff = tariffPlanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tariff Plan not found"));

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && tariff.getCommunityName() != null && !comm.equalsIgnoreCase(tariff.getCommunityName())) {
                throw new RuntimeException("Unauthorized to access this record.");
            }
        }

        return mapToResponse(tariff);
    }

    @Override
    public TariffPlanResponse updateTariff(Long id, TariffPlanRequest request) {
        TariffPlan tariff = tariffPlanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tariff Plan not found"));

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && tariff.getCommunityName() != null && !comm.equalsIgnoreCase(tariff.getCommunityName())) {
                throw new RuntimeException("Unauthorized to access this record.");
            }
        }

        updateTariffFields(tariff, request);
        if (Boolean.TRUE.equals(tariff.getIsActive()) && tariff.getCommunityName() != null) {
            deactivateOtherCommunityTariffs(tariff.getCommunityName(), id);
        }

        tariff = tariffPlanRepository.save(tariff);
        return mapToResponse(tariff);
    }

    @Override
    public void deleteTariff(Long id) {
        getTariffById(id); // check ownership
        tariffPlanRepository.deleteById(id);
    }

    private void deactivateOtherCommunityTariffs(String communityName, Long currentTariffId) {
        List<TariffPlan> activeTariffs = tariffPlanRepository.findByCommunityNameIgnoreCaseAndIsActiveTrue(communityName);
        for (TariffPlan existing : activeTariffs) {
            if (currentTariffId == null || !existing.getId().equals(currentTariffId)) {
                existing.setIsActive(false);
                tariffPlanRepository.save(existing);
            }
        }
    }

    private void updateTariffFields(TariffPlan tariff, TariffPlanRequest request) {
        if (request.getFixedCharge() != null && request.getFixedCharge() < 0) {
            throw new RuntimeException("Fixed charge cannot be negative.");
        }

        tariff.setName(request.getName());
        tariff.setPricePerUnit(request.getPricePerUnit());
        tariff.setFixedCharge(request.getFixedCharge());
        tariff.setSeason(request.getSeason());
        tariff.setEffectiveFrom(request.getEffectiveFrom());
        tariff.setEffectiveTo(request.getEffectiveTo());
        tariff.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);
        tariff.setApartmentId(request.getApartmentId());

        if (request.getCommunityName() != null && !request.getCommunityName().trim().isEmpty()) {
            tariff.setCommunityName(request.getCommunityName());
        }

        User currentUser = securityUtils.getAuthenticatedUser();
        if (tariff.getCommunityName() == null && currentUser != null && currentUser.getCommunityName() != null) {
            tariff.setCommunityName(currentUser.getCommunityName());
        }

        if (request.getTiers() != null && !request.getTiers().isEmpty()) {
            List<TariffTier> tiers = new ArrayList<>();
            for (TariffTierDto dto : request.getTiers()) {
                if (dto.getRatePerUnit() == null || dto.getRatePerUnit() < 0) {
                    throw new RuntimeException("Tier price per unit cannot be negative.");
                }
                TariffTier tier = new TariffTier();
                tier.setMinUnits(dto.getMinUnits() != null ? dto.getMinUnits() : 0.0);
                tier.setMaxUnits(dto.getMaxUnits());
                tier.setRatePerUnit(dto.getRatePerUnit());
                tier.setTierOrder(dto.getTierOrder() != null ? dto.getTierOrder() : 1);
                tier.setTariffPlan(tariff);
                tiers.add(tier);
            }
            tariff.setTiers(tiers);
        }
    }

    private TariffPlanResponse mapToResponse(TariffPlan tariff) {
        List<TariffTierDto> tierDtos = tariff.getTiers().stream()
                .map(t -> new TariffTierDto(t.getId(), t.getMinUnits(), t.getMaxUnits(), t.getRatePerUnit(), t.getTierOrder()))
                .collect(Collectors.toList());

        return new TariffPlanResponse(
                tariff.getId(),
                tariff.getName(),
                tariff.getPricePerUnit(),
                tariff.getFixedCharge(),
                tariff.getSeason(),
                tariff.getEffectiveFrom(),
                tariff.getEffectiveTo(),
                tariff.getIsActive(),
                tariff.getApartmentId(),
                tariff.getCommunityName(),
                tierDtos
        );
    }
}