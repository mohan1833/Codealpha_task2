package com.watermanagement.backend.controller;

import com.watermanagement.backend.dto.ApartmentRequest;
import com.watermanagement.backend.dto.ApartmentResponse;
import com.watermanagement.backend.service.ApartmentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/apartments")
@CrossOrigin(origins = "http://localhost:5173")
public class ApartmentController {

    private final ApartmentService apartmentService;

    public ApartmentController(ApartmentService apartmentService) {
        this.apartmentService = apartmentService;
    }

    @PostMapping
    public ApartmentResponse createApartment(
            @Valid @RequestBody ApartmentRequest request) {

        return apartmentService.createApartment(request);
    }

    @GetMapping
    public List<ApartmentResponse> getAllApartments() {
        return apartmentService.getAllApartments();
    }

    @GetMapping("/{id}")
    public ApartmentResponse getApartmentById(
            @PathVariable Long id) {

        return apartmentService.getApartmentById(id);
    }

    @PutMapping("/{id}")
    public ApartmentResponse updateApartment(
            @PathVariable Long id,
            @Valid @RequestBody ApartmentRequest request) {

        return apartmentService.updateApartment(id, request);
    }

    @DeleteMapping("/{id}")
    public String deleteApartment(@PathVariable Long id) {

        apartmentService.deleteApartment(id);

        return "Apartment deleted successfully";
    }
}