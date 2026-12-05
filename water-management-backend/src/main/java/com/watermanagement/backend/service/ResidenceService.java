package com.watermanagement.backend.service;

import com.watermanagement.backend.entity.Residence;
import com.watermanagement.backend.entity.Role;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.repository.ResidenceRepository;
import com.watermanagement.backend.security.SecurityUtils;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ResidenceService {

    private final ResidenceRepository repository;
    private final SecurityUtils securityUtils;

    public ResidenceService(ResidenceRepository repository, SecurityUtils securityUtils) {
        this.repository = repository;
        this.securityUtils = securityUtils;
    }

    // Add Residence
    public Residence saveResidence(Residence residence) {
        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getCommunityName() != null) {
            residence.setCommunityName(currentUser.getCommunityName());
        }
        residence.setStatus(false); // Not occupied initially
        return repository.save(residence);
    }

    // Get All Residences
    public List<Residence> getAllResidences() {
        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && !comm.trim().isEmpty()) {
                List<Residence> list = repository.findByCommunityNameIgnoreCase(comm.trim());
                if (list.isEmpty()) {
                    list = repository.findByCommunityName(comm.trim());
                }
                return list;
            }
            return java.util.Collections.emptyList();
        }
        return repository.findAll();
    }

    // Get Residence By ID
    public Residence getResidenceById(Long id) {
        Residence residence = repository.findById(id).orElse(null);
        if (residence != null) {
            User currentUser = securityUtils.getAuthenticatedUser();
            if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
                String comm = currentUser.getCommunityName();
                if (comm != null && residence.getCommunityName() != null && !comm.equalsIgnoreCase(residence.getCommunityName())) {
                    throw new RuntimeException("Unauthorized to access this record.");
                }
            }
        }
        return residence;
    }

    // Update Residence
    public Residence updateResidence(Long id, Residence updatedResidence) {
        Residence residence = getResidenceById(id);

        if (residence != null) {
            residence.setResidenceNo(updatedResidence.getResidenceNo());
            residence.setRoomNo(updatedResidence.getRoomNo());
            residence.setOwnerName(updatedResidence.getOwnerName());
            residence.setEmail(updatedResidence.getEmail());
            residence.setPhone(updatedResidence.getPhone());
            residence.setOccupants(updatedResidence.getOccupants());
            residence.setStatus(updatedResidence.getStatus());

            return repository.save(residence);
        }

        return null;
    }

    // Delete Residence
    public void deleteResidence(Long id) {
        getResidenceById(id); // check ownership
        repository.deleteById(id);
    }
}