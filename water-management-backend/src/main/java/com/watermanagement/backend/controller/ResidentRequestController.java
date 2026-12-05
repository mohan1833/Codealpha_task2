package com.watermanagement.backend.controller;

import com.watermanagement.backend.entity.ResidentRequest;
import com.watermanagement.backend.service.ResidentRequestService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
@RestController
@RequestMapping("/api/resident-requests")
@CrossOrigin(origins = "http://localhost:5173")
public class ResidentRequestController {

    private final ResidentRequestService service;

    public ResidentRequestController(ResidentRequestService service) {
        this.service = service;
    }

    @PostMapping
    public ResidentRequest createRequest(@RequestBody ResidentRequest request) {
        return service.saveRequest(request);
    }

    @GetMapping
    public List<ResidentRequest> getAllRequests() {
        return service.getPendingRequests();
    }

    @GetMapping("/pending")
    public List<ResidentRequest> getPendingRequests() {
        return service.getPendingRequests();
    }

    @GetMapping("/all")
    public List<ResidentRequest> getRawAllRequests() {
        return service.getAllRequests();
    }

    @GetMapping("/residents")
    public List<java.util.Map<String, Object>> getApprovedResidents() {
        return service.getCommunityResidents();
    }

    @GetMapping("/invitation-limit")
    public java.util.Map<String, Object> getInvitationLimitStats() {
        return service.getInvitationLimitStats();
    }

    @PostMapping("/setup")
    public ResidentRequest setupResident(@RequestBody ResidentRequest request) {
        return service.setupResident(request);
    }

    @PutMapping("/{id}/approve")
    public ResidentRequest approveRequest(@PathVariable Long id) {
        return service.approveRequest(id);
    }

    @PutMapping("/{id}/reject")
    public ResidentRequest rejectRequest(@PathVariable Long id) {
        return service.rejectRequest(id);
    }

    @DeleteMapping("/{id}")
    public void deleteRequest(@PathVariable Long id) {
        service.deleteRequest(id);
    }
}