package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.CommunityRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CommunityRequestRepository extends JpaRepository<CommunityRequest, Long> {
}