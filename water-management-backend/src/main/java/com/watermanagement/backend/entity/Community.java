package com.watermanagement.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "communities")
public class Community {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String communityName;

    private String address;

    private String city;

    private String state;

    private String pincode;

    private Integer totalFlats;

    @OneToOne
    @JoinColumn(name = "admin_id")
    private User communityAdmin;

    private Boolean deleted = false;
    private java.time.LocalDateTime deletedAt;
    private String deletedBy;

    public Boolean getDeleted() {
        return deleted != null ? deleted : false;
    }

    public void setDeleted(Boolean deleted) {
        this.deleted = deleted;
    }

    public java.time.LocalDateTime getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(java.time.LocalDateTime deletedAt) {
        this.deletedAt = deletedAt;
    }

    public String getDeletedBy() {
        return deletedBy;
    }

    public void setDeletedBy(String deletedBy) {
        this.deletedBy = deletedBy;
    }

    public Community() {
    }

    public Community(Long id, String communityName, String address,
                     String city, String state, String pincode,
                     User communityAdmin) {
        this.id = id;
        this.communityName = communityName;
        this.address = address;
        this.city = city;
        this.state = state;
        this.pincode = pincode;
        this.communityAdmin = communityAdmin;
    }

    public Integer getTotalFlats() {
        return totalFlats;
    }

    public void setTotalFlats(Integer totalFlats) {
        this.totalFlats = totalFlats;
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

    public User getCommunityAdmin() {
        return communityAdmin;
    }

    public void setCommunityAdmin(User communityAdmin) {
        this.communityAdmin = communityAdmin;
    }
}