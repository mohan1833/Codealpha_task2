package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.Apartment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ApartmentRepository extends JpaRepository<Apartment, Long> {
    List<Apartment> findByDeletedFalse();
    List<Apartment> findByDeletedTrue();
}