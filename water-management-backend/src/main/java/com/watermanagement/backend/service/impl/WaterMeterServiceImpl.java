package com.watermanagement.backend.service.impl;

import com.watermanagement.backend.entity.Residence;
import com.watermanagement.backend.entity.Role;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.entity.WaterMeter;
import com.watermanagement.backend.repository.ResidenceRepository;
import com.watermanagement.backend.repository.WaterMeterRepository;
import com.watermanagement.backend.security.SecurityUtils;
import com.watermanagement.backend.service.WaterMeterService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WaterMeterServiceImpl implements WaterMeterService {

    private final WaterMeterRepository repository;
    private final ResidenceRepository residenceRepository;
    private final com.watermanagement.backend.repository.UserRepository userRepository;
    private final SecurityUtils securityUtils;

    public WaterMeterServiceImpl(WaterMeterRepository repository,
                                 ResidenceRepository residenceRepository,
                                 com.watermanagement.backend.repository.UserRepository userRepository,
                                 SecurityUtils securityUtils) {
        this.repository = repository;
        this.residenceRepository = residenceRepository;
        this.userRepository = userRepository;
        this.securityUtils = securityUtils;
    }

    @Override
    public WaterMeter saveMeter(WaterMeter waterMeter) {
        User currentUser = securityUtils.getAuthenticatedUser();

        if (waterMeter.getMeterNumber() == null || waterMeter.getMeterNumber().trim().isEmpty()) {
            throw new RuntimeException("Meter serial number is required.");
        }

        String trimmedMeterNo = waterMeter.getMeterNumber().trim();
        waterMeter.setMeterNumber(trimmedMeterNo);

        String commName = (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN && currentUser.getCommunityName() != null) ?
                currentUser.getCommunityName() : waterMeter.getCommunityName();

        if (commName != null && repository.existsByMeterNumberIgnoreCaseAndCommunityNameIgnoreCase(trimmedMeterNo, commName.trim())) {
            throw new RuntimeException("Meter number " + trimmedMeterNo + " already exists in community " + commName);
        }

        if (waterMeter.getResident() != null && waterMeter.getResident().getId() != null) {
            User resident = userRepository.findById(waterMeter.getResident().getId()).orElse(null);
            if (resident != null) {
                if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN && commName != null && resident.getCommunityName() != null) {
                    if (!commName.equalsIgnoreCase(resident.getCommunityName())) {
                        throw new RuntimeException("Unauthorized: Cannot assign meter to a resident in another community.");
                    }
                }
                waterMeter.setResident(resident);
                if (waterMeter.getResidentName() == null || waterMeter.getResidentName().trim().isEmpty()) {
                    waterMeter.setResidentName(resident.getFullName());
                }
                if (waterMeter.getResidentEmail() == null || waterMeter.getResidentEmail().trim().isEmpty()) {
                    waterMeter.setResidentEmail(resident.getEmail());
                }
                if (commName == null && resident.getCommunityName() != null) {
                    commName = resident.getCommunityName();
                }
            }
        }

        if (waterMeter.getResidence() != null && waterMeter.getResidence().getId() != null) {
            Residence res = residenceRepository.findById(waterMeter.getResidence().getId())
                    .orElse(waterMeter.getResidence());
            if (repository.existsByResidenceId(res.getId())) {
                throw new RuntimeException("This resident already has an active meter.");
            }
            if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN && commName != null && res.getCommunityName() != null) {
                if (!commName.equalsIgnoreCase(res.getCommunityName())) {
                    throw new RuntimeException("Unauthorized: Cannot assign meter to a residence in another community.");
                }
            }
            if (commName == null && res.getCommunityName() != null) {
                commName = res.getCommunityName();
            }
            waterMeter.setResidence(res);
        }

        if (commName != null) {
            waterMeter.setCommunityName(commName);
        }

        if (waterMeter.getCurrentReading() != null && waterMeter.getPreviousReading() != null) {
            double consumption = Math.max(0.0, waterMeter.getCurrentReading() - waterMeter.getPreviousReading());
            waterMeter.setConsumption(consumption);
        }
        return repository.save(waterMeter);
    }

    @Override
    public List<WaterMeter> getAllMeters() {
        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && !comm.trim().isEmpty()) {
                List<WaterMeter> meters = repository.findByCommunityNameIgnoreCase(comm.trim());
                if (meters.isEmpty()) {
                    meters = repository.findByCommunityName(comm.trim());
                }
                if (meters.isEmpty()) {
                    meters = repository.findByResidenceCommunityName(comm.trim());
                }
                return meters;
            }
            return java.util.Collections.emptyList();
        }
        return repository.findAll();
    }

    @Override
    public WaterMeter getMeterById(Long id) {
        WaterMeter meter = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Water Meter not found with ID: " + id));

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && meter.getCommunityName() != null && !comm.equalsIgnoreCase(meter.getCommunityName())) {
                throw new RuntimeException("Unauthorized to access this record.");
            }
        }
        return meter;
    }

    @Override
    public WaterMeter updateMeter(Long id, WaterMeter waterMeter) {
        WaterMeter existing = getMeterById(id);
        if (waterMeter.getMeterNumber() != null) {
            String trimmedMeterNo = waterMeter.getMeterNumber().trim();
            if (!trimmedMeterNo.equalsIgnoreCase(existing.getMeterNumber()) &&
                    repository.existsByMeterNumberIgnoreCase(trimmedMeterNo)) {
                throw new RuntimeException("This meter serial number is already registered.");
            }
            existing.setMeterNumber(trimmedMeterNo);
        }
        if (waterMeter.getPreviousReading() != null) {
            existing.setPreviousReading(waterMeter.getPreviousReading());
        }
        if (waterMeter.getCurrentReading() != null) {
            existing.setCurrentReading(waterMeter.getCurrentReading());
        }
        if (waterMeter.getReadingDate() != null) {
            existing.setReadingDate(waterMeter.getReadingDate());
        }
        if (existing.getCurrentReading() != null && existing.getPreviousReading() != null) {
            double consumption = Math.max(0.0, existing.getCurrentReading() - existing.getPreviousReading());
            existing.setConsumption(consumption);
        }
        if (waterMeter.getResidence() != null) {
            Long newResId = waterMeter.getResidence().getId();
            if (newResId != null && (existing.getResidence() == null || !newResId.equals(existing.getResidence().getId()))) {
                if (repository.existsByResidenceId(newResId)) {
                    throw new RuntimeException("This resident already has an active meter.");
                }
            }
            existing.setResidence(waterMeter.getResidence());
        }
        return repository.save(existing);
    }

    @Override
    public void deleteMeter(Long id) {
        getMeterById(id); // ownership check
        repository.deleteById(id);
    }
}
