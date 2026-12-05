import React, { useState } from "react";
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaPaperPlane } from "react-icons/fa";
import { contactAPI } from "../../services/api";
import "./Contact.css";

function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [communityName, setCommunityName] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await contactAPI.sendInquiry({
        name,
        email,
        communityName,
        message
      });
      setSubmitted(true);
      setName("");
      setEmail("");
      setCommunityName("");
      setMessage("");
      setTimeout(() => setSubmitted(false), 6000);
    } catch (err) {
      console.error("Error submitting query:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="contact-section">
      <div className="section-header">
        <span className="section-tag">Get in Touch</span>
        <h2 className="section-title">Schedule a Community Onboarding Demo</h2>
        <p className="section-subtitle">
          Have questions about Spring Boot REST API integration or apartment water tariffs? Send us a message.
        </p>
      </div>

      <div className="contact-container">
        <div className="glass-card contact-info-card">
          <h3>Contact Information</h3>
          <p>Reach out directly to our smart water management engineering team.</p>

          <div className="info-list">
            <div className="info-item">
              <FaEnvelope className="info-icon" />
              <div>
                <strong>Email Us</strong>
                <p>support@waterflow.io</p>
              </div>
            </div>
            <div className="info-item">
              <FaPhone className="info-icon" />
              <div>
                <strong>Call Us</strong>
                <p>+91 (800) 123-WATER</p>
              </div>
            </div>
            <div className="info-item">
              <FaMapMarkerAlt className="info-icon" />
              <div>
                <strong>Headquarters</strong>
                <p>Tech Innovation Park, Sector 5, Bengaluru</p>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card contact-form-card">
          {submitted ? (
            <div className="submission-success">
              <span className="badge badge-approved">Message Sent!</span>
              <h3>Thank you for reaching out</h3>
              <p>Our team will contact you shortly to set up your community workspace.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Your Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Ramesh Chandra"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="e.g. ramesh@apartment.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Apartment Community Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Prestige Heights"
                  value={communityName}
                  onChange={(e) => setCommunityName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Message / Inquiry</label>
                <textarea
                  className="form-textarea"
                  rows="3"
                  placeholder="Tell us about your flat count and current meter setup..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                ></textarea>
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Sending..." : <>Send Inquiry <FaPaperPlane /></>}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export default Contact;