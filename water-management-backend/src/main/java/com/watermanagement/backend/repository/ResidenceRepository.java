package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.Residence;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResidenceRepository extends JpaRepository<Residence, Long> {

    Optional<Residence> findByResidenceNo(String residenceNo);
    Optional<Residence> findByResidenceNoAndCommunityName(String residenceNo, String communityName);
    List<Residence> findByCommunityName(String communityName);
    List<Residence> findByCommunityNameIgnoreCase(String communityName);
    List<Residence> findByDeletedFalse();
    List<Residence> findByDeletedTrue();
}