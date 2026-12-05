package com.watermanagement.backend.dto;

public class ApartmentResponse {

    private Long id;
    private String apartmentName;
    private String address;
    private String city;
    private String state;
    private String pincode;

    public ApartmentResponse() {
    }

    public ApartmentResponse(Long id, String apartmentName,
                             String address, String city,
                             String state, String pincode) {
        this.id = id;
        this.apartmentName = apartmentName;
        this.address = address;
        this.city = city;
        this.state = state;
        this.pincode = pincode;
    }

    public Long getId() {
        return id;
    }

    public String getApartmentName() {
        return apartmentName;
    }

    public String getAddress() {
        return address;
    }

    public String getCity() {
        return city;
    }

    public String getState() {
        return state;
    }

    public String getPincode() {
        return pincode;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setApartmentName(String apartmentName) {
        this.apartmentName = apartmentName;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public void setState(String state) {
        this.state = state;
    }

    public void setPincode(String pincode) {
        this.pincode = pincode;
    }
}