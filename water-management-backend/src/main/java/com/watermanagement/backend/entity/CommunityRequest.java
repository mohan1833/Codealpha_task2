package com.watermanagement.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "community_requests")
public class CommunityRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String communityName;

    private String communityHeadName;

    @Column(unique = true)
    private String email;

    private String phone;

    private String address;

    private String city;

    private String state;

    private String pincode;

    private String status;

    public CommunityRequest() {
    }

    public CommunityRequest(Long id, String communityName, String communityHeadName,
                            String email, String phone, String address,
                            String city, String state, String pincode,
                            String status) {
        this.id = id;
        this.communityName = communityName;
        this.communityHeadName = communityHeadName;
        this.email = email;
        this.phone = phone;
        this.address = address;
        this.city = city;
        this.state = state;
        this.pincode = pincode;
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCommunityName() {
        return communityName;
    }

    public void setCommunityName(String communityName) {
        this.communityName = communityName;
    }

    public String getCommunityHeadName() {
        return communityHeadName;
    }

    public void setCommunityHeadName(String communityHeadName) {
        this.communityHeadName = communityHeadName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getPincode() {
        return pincode;
    }

    public void setPincode(String pincode) {
        this.pincode = pincode;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}