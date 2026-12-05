package com.watermanagement.backend.service;

import com.watermanagement.backend.dto.ApartmentRequest;
import com.watermanagement.backend.dto.ApartmentResponse;

import java.util.List;

public interface ApartmentService {

    ApartmentResponse createApartment(ApartmentRequest request);

    List<ApartmentResponse> getAllApartments();

    ApartmentResponse getApartmentById(Long id);

    ApartmentResponse updateApartment(Long id, ApartmentRequest request);

    void deleteApartment(Long id);
}