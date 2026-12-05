package com.watermanagement.backend.dto;

public class LoginResponse {

    private String token;
    private String role;
    private String message;
    private Long id;
    private String fullName;
    private String email;
    private String communityName;

    public LoginResponse() {
    }

    public LoginResponse(String token, String role, String message) {
        this.token = token;
        this.role = role;
        this.message = message;
    }

    public LoginResponse(String token, String role, String message, Long id, String fullName, String email, String communityName) {
        this.token = token;
        this.role = role;
        this.message = message;
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.communityName = communityName;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getCommunityName() {
        return communityName;
    }

    public void setCommunityName(String communityName) {
        this.communityName = communityName;
    }
}