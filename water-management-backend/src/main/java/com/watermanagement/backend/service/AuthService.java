package com.watermanagement.backend.service;

import com.watermanagement.backend.dto.RegisterRequest;

public interface AuthService {

    String registerCommunityAdmin(RegisterRequest request);

}