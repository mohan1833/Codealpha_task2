package com.watermanagement.backend.service.impl;

import com.watermanagement.backend.entity.Household;
import com.watermanagement.backend.entity.Role;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.repository.HouseholdRepository;
import com.watermanagement.backend.repository.UserRepository;
import com.watermanagement.backend.security.SecurityUtils;
import com.watermanagement.backend.service.HouseholdService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HouseholdServiceImpl implements HouseholdService {

    private final HouseholdRepository householdRepository;
    private final UserRepository userRepository;
    private final SecurityUtils securityUtils;

    public HouseholdServiceImpl(HouseholdRepository householdRepository,
                                UserRepository userRepository,
                                SecurityUtils securityUtils) {
        this.householdRepository = householdRepository;
        this.userRepository = userRepository;
        this.securityUtils = securityUtils;
    }

    @Override
    public Household saveHousehold(Household household) {
        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getCommunityName() != null) {
            household.setCommunityName(currentUser.getCommunityName());
        }
        return householdRepository.save(household);
    }

    @Override
    public List<Household> getAllHouseholds() {
        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && !comm.trim().isEmpty()) {
                List<Household> list = householdRepository.findByCommunityNameIgnoreCase(comm.trim());
                if (list.isEmpty()) {
                    list = householdRepository.findByCommunityName(comm.trim());
                }
                if (list.isEmpty()) {
                    list = householdRepository.findByApartmentApartmentName(comm.trim());
                }
                return list;
            }
            return java.util.Collections.emptyList();
        }
        return householdRepository.findAll();
    }

    @Override
    public Household getHouseholdById(Long id) {
        Household household = householdRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Household not found"));

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && household.getCommunityName() != null && !comm.equalsIgnoreCase(household.getCommunityName())) {
                throw new RuntimeException("Unauthorized to access this record.");
            }
        }
        return household;
    }

    @Override
    public Household updateHousehold(Long id, Household household) {
        Household existing = getHouseholdById(id);

        existing.setHouseNumber(household.getHouseNumber());
        existing.setTotalMembers(household.getTotalMembers());
        existing.setWaterMeterNumber(household.getWaterMeterNumber());
        existing.setApartment(household.getApartment());
        existing.setResident(household.getResident());

        return householdRepository.save(existing);
    }

    @Override
    public void deleteHousehold(Long id) {
        getHouseholdById(id); // check ownership
        householdRepository.deleteById(id);
    }

    @Override
    public Household assignResident(Long householdId, Long userId) {
        Household household = getHouseholdById(householdId);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Resident not found"));

        household.setResident(user);

        return householdRepository.save(household);
    }

    @Override
    public Household configureWaterMeter(Long householdId, String meterNumber) {
        Household household = getHouseholdById(householdId);

        household.setWaterMeterNumber(meterNumber);

        return householdRepository.save(household);
    }
}