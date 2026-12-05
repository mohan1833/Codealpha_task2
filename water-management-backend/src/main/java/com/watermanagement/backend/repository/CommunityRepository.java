package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.Community;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommunityRepository extends JpaRepository<Community, Long> {
    List<Community> findByDeletedFalse();
    List<Community> findByDeletedTrue();
}