import React from "react";
import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";
import FeaturesComponent from "../components/Features/Features";

function Features() {
  return (
    <div className="page-wrapper">
      <Navbar />
      <section style={{ padding: "3rem 2rem 1rem 2rem", textAlign: "center" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: "800", marginBottom: "0.5rem" }}>
          Platform Capabilities & Features
        </h1>
        <p style={{ fontSize: "1.1rem", color: "var(--text-muted)", maxWidth: "700px", margin: "0 auto" }}>
          Explore the suite of tools designed to automate water utility management for apartment communities.
        </p>
      </section>
      <FeaturesComponent />
      <Footer />
    </div>
  );
}

export default Features;
