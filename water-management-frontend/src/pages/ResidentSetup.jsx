import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { FaTint, FaKey, FaUser, FaEnvelope, FaLock, FaHome, FaCheckCircle } from "react-icons/fa";
import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";
import { useAuth } from "../services/AuthContext";
import { residentAPI } from "../services/api";
import "./ResidentSetup.css";

function ResidentSetup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();

  const codeFromUrl = searchParams.get("code") || "";

  const [accessCode, setAccessCode] = useState(codeFromUrl);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [flatNo, setFlatNo] = useState("");
  const [meterNumber, setMeterNumber] = useState("");
  const [communityName, setCommunityName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [isFlatPreassigned, setIsFlatPreassigned] = useState(false);
  const [isMeterPreassigned, setIsMeterPreassigned] = useState(false);

  const normalizeCode = (str) => {
    if (!str) return "";
    return str.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  };

  useEffect(() => {
    const targetCode = codeFromUrl || accessCode;
    if (targetCode) {
      const clean = targetCode.trim();
      fetchInvitationDetails(clean);
    }
  }, [codeFromUrl]);

  const fetchInvitationDetails = async (code) => {
    if (!code) return;
    const targetNorm = normalizeCode(code);
    let found = null;

    // 1. Try local storage caches first
    try {
      const storedReqs = JSON.parse(localStorage.getItem("wm_resident_requests") || "[]");
      const storedInvs = JSON.parse(localStorage.getItem("wm_invitations") || "[]");
      const combined = [...storedReqs, ...storedInvs];
      found = combined.find((r) => 
        (r.accessCode && normalizeCode(r.accessCode) === targetNorm) || 
        (r.id && normalizeCode(r.id) === targetNorm) ||
        (r.accessCode && targetNorm.includes(normalizeCode(r.accessCode)))
      );
    } catch (err) {}

    // 2. Fetch from Spring Boot backend REST API
    try {
      const allReqs = await residentAPI.getAll();
      if (Array.isArray(allReqs) && allReqs.length > 0) {
        const backendFound = allReqs.find((r) => 
          (r.accessCode && normalizeCode(r.accessCode) === targetNorm) || 
          (r.id && normalizeCode(r.id) === targetNorm) ||
          (r.accessCode && targetNorm.includes(normalizeCode(r.accessCode)))
        );
        if (backendFound) {
          found = { ...found, ...backendFound };
        }
      }
    } catch (err) {
      console.warn("Backend invitation query notice:", err);
    }

    if (found) {
      const foundEmail = found.email ? found.email.trim().toLowerCase() : "";
      const foundName = (found.residentName || found.fullName || found.name || "").trim().toLowerCase();

      if (found.residentName || found.fullName || found.name) {
        setFullName(found.residentName || found.fullName || found.name);
      }
      if (found.email) {
        setEmail(found.email);
      }
      if (found.residenceNo || found.flatNo || found.roomNo) {
        setFlatNo(found.residenceNo || found.flatNo || found.roomNo);
        setIsFlatPreassigned(true);
      }
      if (found.communityName) {
        setCommunityName(found.communityName);
      }

      // Resolve Water Meter Number directly from invitation or registered meters
      let resolvedMeterNo = found.meterNumber || found.waterMeterNumber || "";
      if (!resolvedMeterNo && foundEmail) {
        try {
          const storedMeters = JSON.parse(localStorage.getItem("wm_water_meters") || "[]");
          const meterMatch = storedMeters.find(
            (m) => (m.residentEmail && m.residentEmail.trim().toLowerCase() === foundEmail) ||
                   (m.residentName && m.residentName.trim().toLowerCase() === foundName)
          );
          if (meterMatch) {
            resolvedMeterNo = meterMatch.meterNumber;
          }
        } catch (e) {}
      }

      if (resolvedMeterNo) {
        setMeterNumber(resolvedMeterNo);
        setIsMeterPreassigned(true);
      }
    }
  };

  const handleSetupSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    const rawCommunity = (communityName && communityName !== "A1") ? communityName : "";
    const finalMeterNo = meterNumber || ("WM-" + Math.floor(1000 + Math.random() * 9000));

    // 1. Store resident details in backend database
    let savedReq = null;
    try {
      savedReq = await residentAPI.setupAccount({
        accessCode: accessCode,
        residentName: fullName,
        email: email,
        residenceNo: flatNo || "A-101",
        meterNumber: finalMeterNo,
        communityName: rawCommunity,
        password: password
      });
    } catch (backendErr) {
      console.warn("Backend save notice:", backendErr);
    }

    const activeCommunity = savedReq?.communityName || rawCommunity || "M";

    // 2. Persist registered resident account for authentication
    const newResidentAccount = {
      id: savedReq?.id || Math.floor(100 + Math.random() * 900),
      name: fullName,
      email: email.trim().toLowerCase(),
      password: password,
      flatNo: flatNo || "A-101",
      meterNumber: finalMeterNo,
      communityName: activeCommunity,
      role: "RESIDENT",
      status: "APPROVED"
    };

    const existingResidents = JSON.parse(localStorage.getItem("wm_residents") || "[]");
    localStorage.setItem("wm_residents", JSON.stringify([newResidentAccount, ...existingResidents.filter(r => r.email !== email.trim().toLowerCase())]));

    // 3. Mark request as APPROVED in cached resident requests
    try {
      const storedReqs = JSON.parse(localStorage.getItem("wm_resident_requests") || "[]");
      const updatedReqs = storedReqs.map(req => {
        if (
          (accessCode && req.accessCode === accessCode) ||
          (email && req.email && req.email.toLowerCase() === email.trim().toLowerCase())
        ) {
          return { ...req, status: "APPROVED", residentName: fullName, meterNumber: finalMeterNo, communityName: activeCommunity };
        }
        return req;
      });
      localStorage.setItem("wm_resident_requests", JSON.stringify(updatedReqs));
    } catch (e) {}

    const residentUser = {
      id: savedReq?.id || newResidentAccount.id,
      name: fullName,
      email: email,
      flatNo: flatNo || "A-101",
      meterNumber: finalMeterNo,
      communityName: activeCommunity,
      role: "RESIDENT",
      token: `res-token-${Math.floor(1000 + Math.random() * 9000)}`
    };

    // Protect active admin sessions from being overwritten
    const currentUser = JSON.parse(localStorage.getItem("wm_user") || "null");
    const isCurrentAdmin = currentUser && (currentUser.role === "COMMUNITY_ADMIN" || currentUser.role === "SUPERADMIN" || currentUser.role === "SUPER_ADMIN");

    if (!isCurrentAdmin) {
      if (login) {
        login(residentUser);
      } else {
        localStorage.setItem("wm_user", JSON.stringify(residentUser));
      }
      setSuccessMsg(`Account created successfully for ${fullName} (${activeCommunity})! Redirecting to Resident Dashboard...`);
      setTimeout(() => {
        navigate("/dashboard/resident");
      }, 1500);
    } else {
      setSuccessMsg(`Resident account activated for ${fullName} (${activeCommunity})! Permanent Meter: ${finalMeterNo}. Admin session preserved.`);
    }
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="setup-container">
        <div className="glass-card setup-card">
          <div className="setup-header">
            <div className="logo-icon-wrapper">
              <FaTint className="logo-icon" />
            </div>
            <h2>Resident Account Setup</h2>
            <p>Accept your community invitation and set up your password</p>
          </div>

          {errorMsg && <div className="error-banner">{errorMsg}</div>}
          {successMsg && (
            <div className="success-banner-box">
              <FaCheckCircle className="banner-icon" />
              <div>
                <h4>Setup Complete</h4>
                <p>{successMsg}</p>
              </div>
            </div>
          )}

          {!successMsg && (
            <form onSubmit={handleSetupSubmit} className="setup-form">
              <div className="info-notice">
                <FaHome style={{ marginRight: "0.5rem" }} />
                <strong>Invitation Required:</strong> Enter the access key sent by your Community Admin to activate your apartment account.
              </div>

              <div className="form-group">
                <label>Invitation Access Key</label>
                <div className="input-with-icon">
                  <FaKey className="field-icon" />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Invitation Access Key"
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Full Name</label>
                  <div className="input-with-icon">
                    <FaUser className="field-icon" />
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Full Name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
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
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Flat / Unit Number</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Flat / Unit Number"
                    value={flatNo}
                    onChange={(e) => setFlatNo(e.target.value)}
                    readOnly={isFlatPreassigned}
                    style={isFlatPreassigned ? { backgroundColor: "#f3f4f6", cursor: "not-allowed" } : {}}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Water Meter Number (Assigned by Admin)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Assigned Meter Number"
                    value={meterNumber || ""}
                    onChange={(e) => setMeterNumber(e.target.value)}
                    readOnly={isMeterPreassigned}
                    style={{ backgroundColor: "#e0f2fe", color: "#0369a1", fontWeight: "600", cursor: isMeterPreassigned ? "not-allowed" : "text" }}
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Create Password</label>
                  <div className="input-with-icon">
                    <FaLock className="field-icon" />
                    <input
                      type="password"
                      className="form-input"
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Confirm Password</label>
                  <div className="input-with-icon">
                    <FaLock className="field-icon" />
                    <input
                      type="password"
                      className="form-input"
                      placeholder="Confirm Password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-full mt-3">
                Create Account & Go to Resident Dashboard
              </button>
            </form>
          )}

          <div className="setup-footer-link">
            <p>Already created a password? <Link to="/login">Sign In Here</Link></p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default ResidentSetup;
