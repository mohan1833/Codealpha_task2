package com.watermanagement.backend.exception;

public class EmailAlreadyExistsException extends RuntimeException {

    public EmailAlreadyExistsException() {
        super("This email is already registered. One email can be used by only one user.");
    }

    public EmailAlreadyExistsException(String message) {
        super(message);
    }
}
