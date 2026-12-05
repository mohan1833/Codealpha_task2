import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FaTint, FaBuilding, FaCheckCircle, FaUser, FaEnvelope, FaLock, FaPhone, FaMapMarkerAlt } from "react-icons/fa";
import { authAPI } from "../services/api";
import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Community Admin Form State
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminPhone, setAdminPhone] = useState("");
  const [communityName, setCommunityName] = useState("");
  const [communityAddress, setCommunityAddress] = useState("");
  const [totalFlats, setTotalFlats] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");

  const handleCommunityAdminSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setSuccessMsg("");
    setErrorMsg("");

    if (adminPhone.replace(/\D/g, "").length !== 10) {
      setErrorMsg("Phone number must be exactly 10 digits.");
      setLoading(false);
      return;
    }

    try {
      const response = await authAPI.registerCommunityAdmin({
        fullName: adminName,
        email: adminEmail,
        phoneNumber: adminPhone,
        password: adminPassword,
        communityName: communityName,
        address: communityAddress,
        city: city,
        state: state,
        pincode: pincode,
        totalFlats: Number(totalFlats)
      });

      setSuccessMsg(response);
    } catch (error) {

    setErrorMsg(
      typeof error === "string"
        ? error
        : error.message || "Registration Failed"
    );

  } finally {

    setLoading(false);

  }
};

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="register-container">
        <div className="glass-card register-card">
          <div className="register-header">
            <div className="logo-icon-wrapper">
              <FaTint className="logo-icon" />
            </div>
            <h2>Community Admin Registration</h2>
            <p>Submit your apartment community for Super Admin approval</p>
          </div>

          {errorMsg && <div className="error-banner" style={{ marginBottom: "1rem" }}>{errorMsg}</div>}

          {successMsg ? (
            <div className="success-banner-box">
              <FaCheckCircle className="banner-icon" />
              <div>
                <h4>Request Sent to Super Admin</h4>
                <p>{successMsg}</p>
              </div>
              <Link to="/login" className="btn btn-primary btn-sm mt-3">Go to Login</Link>
            </div>
          ) : (
            <form onSubmit={handleCommunityAdminSubmit} className="register-form" autoComplete="off">
              <div className="info-notice">
                <FaBuilding style={{ marginRight: "0.5rem" }} />
                <strong>Super Admin Approval Required:</strong> Submitting this form saves your community credentials into the database in PENDING status until a Super Admin approves your account.
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Admin Full Name</label>
                  <div className="input-with-icon">
                    <FaUser className="field-icon" />
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Admin Full Name"
                      name="admin_full_name"
                      autoComplete="off"
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <div className="input-with-icon">
                    <FaEnvelope className="field-icon" />
                    <input
                      type="email"
                      className="form-input"
                      placeholder="Email Address"
                      name="community_admin_email"
                      autoComplete="new-email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    className="form-input"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    autoComplete="off"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>State</label>
                  <input
                    type="text"
                    className="form-input"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="State"
                    autoComplete="off"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Pincode</label>
                  <input
                    type="text"
                    className="form-input"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Pincode"
                    maxLength="6"
                    autoComplete="off"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number</label>
                  <div className="input-with-icon">
                    <FaPhone className="field-icon" />
                    <input
                      type="text"
                      inputMode="numeric"
                      className="form-input"
                      placeholder="10-digit Phone Number"
                      maxLength="10"
                      name="phone_number"
                      autoComplete="off"
                      value={adminPhone}
                      onChange={(e) => setAdminPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <div className="input-with-icon">
                    <FaLock className="field-icon" />
                    <input
                      type="password"
                      className="form-input"
                      placeholder="Password"
                      name="community_admin_password"
                      autoComplete="new-password"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Apartment Community Name</label>
                  <div className="input-with-icon">
                    <FaBuilding className="field-icon" />
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Apartment Community Name"
                      value={communityName}
                      onChange={(e) => setCommunityName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Total Number of Flats</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="Total Number of Flats"
                    value={totalFlats}
                    onChange={(e) => setTotalFlats(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Community Address / Location</label>
                <div className="input-with-icon">
                  <FaMapMarkerAlt className="field-icon" />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Community Address"
                    value={communityAddress}
                    onChange={(e) => setCommunityAddress(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? "Submitting Registration..." : "Submit Registration for Super Admin Approval"}
              </button>
            </form>
          )}

          <div className="register-footer-link">
            <p>Already have an account? <Link to="/login">Sign In</Link></p>
            <p className="mt-2" style={{ fontSize: "0.85rem", color: "var(--text-dim)" }}>
              Are you an apartment resident? <Link to="/accept-invitation">Accept Invitation & Set Password</Link>
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Register;
