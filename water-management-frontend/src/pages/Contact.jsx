import React from "react";
import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";
import ContactComponent from "../components/Contact/Contact";

function Contact() {
  return (
    <div className="page-wrapper">
      <Navbar />
      <section style={{ padding: "3rem 2rem 1rem 2rem", textAlign: "center" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: "800", marginBottom: "0.5rem" }}>
          Get in Touch
        </h1>
        <p style={{ fontSize: "1.1rem", color: "var(--text-muted)", maxWidth: "700px", margin: "0 auto" }}>
          Have questions about onboarding your apartment community? Contact our platform specialists today.
        </p>
      </section>
      <ContactComponent />
      <Footer />
    </div>
  );
}

export default Contact;
