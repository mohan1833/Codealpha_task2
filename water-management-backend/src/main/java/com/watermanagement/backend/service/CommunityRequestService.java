package com.watermanagement.backend.service;

import com.watermanagement.backend.entity.Community;
import com.watermanagement.backend.entity.CommunityRequest;
import com.watermanagement.backend.entity.Role;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.repository.CommunityRepository;
import com.watermanagement.backend.repository.CommunityRequestRepository;
import com.watermanagement.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CommunityRequestService {

    private final CommunityRequestRepository requestRepository;
    private final CommunityRepository communityRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public CommunityRequestService(
            CommunityRequestRepository requestRepository,
            CommunityRepository communityRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.requestRepository = requestRepository;
        this.communityRepository = communityRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Save Community Request
    public CommunityRequest saveRequest(CommunityRequest request) {
        request.setStatus("PENDING");
        return requestRepository.save(request);
    }

    // Get All Requests
    public List<CommunityRequest> getAllRequests() {
        return requestRepository.findAll();
    }

    // Get Request By Id
    public CommunityRequest getRequestById(Long id) {
        return requestRepository.findById(id).orElse(null);
    }

    // Approve Community Request
    public CommunityRequest approveRequest(Long id) {

        CommunityRequest request = requestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        // Already approved
        if ("APPROVED".equalsIgnoreCase(request.getStatus())) {
            return request;
        }

        // Update status
        request.setStatus("APPROVED");
        request = requestRepository.save(request);

        String emailNorm = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        if (!userRepository.existsByEmailIgnoreCase(emailNorm)) {

            User admin = new User();

            admin.setFullName(request.getCommunityHeadName());
            admin.setEmail(emailNorm);
            admin.setPhoneNumber(request.getPhone());

            // Encrypt temporary password
            admin.setPassword(passwordEncoder.encode("Admin@123"));

            admin.setRole(Role.COMMUNITY_ADMIN);
            admin.setStatus(com.watermanagement.backend.entity.UserStatus.APPROVED);

            admin = userRepository.save(admin);

            // Create Community
            Community community = new Community();

            community.setCommunityName(request.getCommunityName());
            community.setAddress(request.getAddress());
            community.setCity(request.getCity());
            community.setState(request.getState());
            community.setPincode(request.getPincode());

            community.setCommunityAdmin(admin);

            communityRepository.save(community);
        }

        return request;
    }

    // Reject Request
    public CommunityRequest rejectRequest(Long id) {

        CommunityRequest request = requestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        request.setStatus("REJECTED");

        return requestRepository.save(request);
    }
}