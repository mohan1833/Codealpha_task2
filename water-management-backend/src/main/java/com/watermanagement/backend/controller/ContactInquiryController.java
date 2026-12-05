package com.watermanagement.backend.controller;

import com.watermanagement.backend.entity.ContactInquiry;
import com.watermanagement.backend.repository.ContactInquiryRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contact-inquiries")
@CrossOrigin(origins = "http://localhost:5173")
public class ContactInquiryController {

    private final ContactInquiryRepository contactInquiryRepository;

    public ContactInquiryController(ContactInquiryRepository contactInquiryRepository) {
        this.contactInquiryRepository = contactInquiryRepository;
    }

    @PostMapping
    public ContactInquiry createInquiry(@RequestBody ContactInquiry inquiry) {
        if (inquiry.getStatus() == null || inquiry.getStatus().trim().isEmpty()) {
            inquiry.setStatus("NEW");
        }
        inquiry.setDeleted(false);
        return contactInquiryRepository.save(inquiry);
    }

    @GetMapping
    public List<ContactInquiry> getAllInquiries() {
        return contactInquiryRepository.findByDeletedFalseOrderByIdDesc();
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ContactInquiry> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return contactInquiryRepository.findById(id).map(inquiry -> {
            if (body.containsKey("status")) {
                inquiry.setStatus(body.get("status"));
            }
            ContactInquiry updated = contactInquiryRepository.save(inquiry);
            return ResponseEntity.ok(updated);
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteInquiry(@PathVariable Long id) {
        return contactInquiryRepository.findById(id).map(inquiry -> {
            inquiry.setDeleted(true);
            contactInquiryRepository.save(inquiry);
            return ResponseEntity.noContent().<Void>build();
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
