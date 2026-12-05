package com.watermanagement.backend.controller;

import com.watermanagement.backend.entity.CommunityRequest;
import com.watermanagement.backend.service.CommunityRequestService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/community-requests")
@CrossOrigin(origins = "http://localhost:5173")

public class CommunityRequestController {

    private final CommunityRequestService service;

    public CommunityRequestController(CommunityRequestService service) {
        this.service = service;

    }

    @PostMapping
    public CommunityRequest createRequest(@RequestBody CommunityRequest request) {
        return service.saveRequest(request);
    }

    @GetMapping
    public List<CommunityRequest> getAllRequests() {
        return service.getAllRequests();
    }

    @PutMapping("/{id}/approve")
    public CommunityRequest approveRequest(@PathVariable Long id) {
        return service.approveRequest(id);
    }

    @PutMapping("/{id}/reject")
    public CommunityRequest rejectRequest(@PathVariable Long id) {
        return service.rejectRequest(id);
    }
}