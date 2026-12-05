package com.watermanagement.backend.entity;

public enum PaymentStatus {
    CREATED,
    PENDING,
    SUCCESS,
    AUTHORIZED,
    CAPTURED,
    FAILED,
    CANCELLED,
    REFUNDED
}