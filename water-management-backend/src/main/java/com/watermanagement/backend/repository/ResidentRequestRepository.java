package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.ResidentRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResidentRequestRepository extends JpaRepository<ResidentRequest, Long> {

    Optional<ResidentRequest> findByEmail(String email);
    Optional<ResidentRequest> findByEmailAndCommunityName(String email, String communityName);
    Optional<ResidentRequest> findByEmailAndCommunityNameIgnoreCase(String email, String communityName);

    Optional<ResidentRequest> findByAccessCode(String accessCode);
    Optional<ResidentRequest> findByInvitationToken(String invitationToken);

    Optional<ResidentRequest> findByEmailIgnoreCaseAndCommunityNameIgnoreCaseAndStatusIn(String email, String communityName, List<String> statuses);

    List<ResidentRequest> findByCommunityName(String communityName);
    List<ResidentRequest> findByCommunityNameIgnoreCase(String communityName);
    List<ResidentRequest> findByCommunityNameIgnoreCaseAndStatusInAndDeletedFalse(String communityName, List<String> statuses);

    long countByCommunityNameAndStatusNotIn(String communityName, List<String> statuses);

    List<ResidentRequest> findByResidenceNoAndCommunityNameAndStatusNotIn(String residenceNo, String communityName, List<String> statuses);

    List<ResidentRequest> findByDeletedFalse();
    List<ResidentRequest> findByDeletedTrue();
}