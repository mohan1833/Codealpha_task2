package com.watermanagement.backend.service.impl;

import com.watermanagement.backend.dto.ApartmentRequest;
import com.watermanagement.backend.dto.ApartmentResponse;
import com.watermanagement.backend.entity.Apartment;
import com.watermanagement.backend.repository.ApartmentRepository;
import com.watermanagement.backend.service.ApartmentService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ApartmentServiceImpl implements ApartmentService {

    private final ApartmentRepository apartmentRepository;

    public ApartmentServiceImpl(ApartmentRepository apartmentRepository) {
        this.apartmentRepository = apartmentRepository;
    }

    @Override
    public ApartmentResponse createApartment(ApartmentRequest request) {

        Apartment apartment = new Apartment();

        apartment.setApartmentName(request.getApartmentName());
        apartment.setAddress(request.getAddress());
        apartment.setCity(request.getCity());
        apartment.setState(request.getState());
        apartment.setPincode(request.getPincode());

        Apartment saved = apartmentRepository.save(apartment);

        return mapToResponse(saved);
    }

    @Override
    public List<ApartmentResponse> getAllApartments() {

        return apartmentRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ApartmentResponse getApartmentById(Long id) {

        Apartment apartment = apartmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Apartment Not Found"));

        return mapToResponse(apartment);
    }

    @Override
    public ApartmentResponse updateApartment(Long id, ApartmentRequest request) {

        Apartment apartment = apartmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Apartment Not Found"));

        apartment.setApartmentName(request.getApartmentName());
        apartment.setAddress(request.getAddress());
        apartment.setCity(request.getCity());
        apartment.setState(request.getState());
        apartment.setPincode(request.getPincode());

        Apartment updated = apartmentRepository.save(apartment);

        return mapToResponse(updated);
    }

    @Override
    public void deleteApartment(Long id) {

        apartmentRepository.deleteById(id);
    }

    private ApartmentResponse mapToResponse(Apartment apartment) {

        ApartmentResponse response = new ApartmentResponse();

        response.setId(apartment.getId());
        response.setApartmentName(apartment.getApartmentName());
        response.setAddress(apartment.getAddress());
        response.setCity(apartment.getCity());
        response.setState(apartment.getState());
        response.setPincode(apartment.getPincode());

        return response;
    }
}