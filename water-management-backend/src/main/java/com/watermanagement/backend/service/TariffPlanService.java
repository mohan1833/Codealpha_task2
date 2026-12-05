package com.watermanagement.backend.service;

import com.watermanagement.backend.dto.TariffPlanRequest;
import com.watermanagement.backend.dto.TariffPlanResponse;

import java.util.List;

public interface TariffPlanService {

    TariffPlanResponse createTariff(TariffPlanRequest request);

    List<TariffPlanResponse> getAllTariffs();

    List<TariffPlanResponse> getTariffsByApartment(Long apartmentId);

    TariffPlanResponse getTariffById(Long id);

    TariffPlanResponse updateTariff(Long id, TariffPlanRequest request);

    void deleteTariff(Long id);
}