package com.watermanagement.backend.service;

import com.watermanagement.backend.entity.Household;

import java.util.List;

public interface HouseholdService {

    Household saveHousehold(Household household);

    List<Household> getAllHouseholds();

    Household getHouseholdById(Long id);

    Household updateHousehold(Long id, Household household);

    void deleteHousehold(Long id);

    Household assignResident(Long householdId, Long userId);

    Household configureWaterMeter(Long householdId, String meterNumber);
}