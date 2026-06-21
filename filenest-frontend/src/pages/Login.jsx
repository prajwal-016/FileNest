import { useState } from "react";
import API from "../api/axiosConfig";
import { useNavigate } from "react-router-dom";

function Login({ setToken }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await API.post("/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", response.data.token);
      setToken(response.data.token);

      setMessage("Login successful ✅");

      navigate("/dashboard");

      console.log("Login Response:", response.data);
    } catch (error) {
      console.log(error);
      setMessage("Login failed ❌ Check email or password");
    }
  };

  return (
    <div className="container min-vh-100 d-flex align-items-center justify-content-center">
      <div className="row justify-content-center w-100">
        <div className="col-md-5 col-lg-4">
          <div className="card shadow-lg border-light text-center p-4">
            <div className="card-body">
              {/* Website Logo for Login Header */}
              <div className="mb-3">
                <img src="/logo.png" alt="FileNest Logo" style={{ height: "64px" }} />
              </div>

              <h1 className="h2 mb-1 gradient-text-earth">FileNest</h1>
              <p className="font-serif-subtitle mb-4">Securely nested files for your workflow</p>

              {message && (
                <div className={`alert text-center py-2 mb-3 ${message.includes("successful") ? "alert-success" : "alert-danger"}`}>
                  {message}
                </div>
              )}

              <form onSubmit={handleLogin} className="text-start">
                <div className="mb-3">
                  <label className="form-label fw-bold text-secondary" style={{ fontSize: "0.85rem" }}>
                    Email Address
                  </label>
                  <div className="input-group">
                    <input
                      type="email"
                      className="form-control"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-bold text-secondary" style={{ fontSize: "0.85rem" }}>
                    Password
                  </label>
                  <div className="input-group">
                    <input
                      type="password"
                      className="form-control"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button className="btn btn-primary w-100 py-2 d-flex align-items-center justify-content-center" type="submit">
                  <span>Access Your Nest</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="ms-2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                </button>
              </form>
            </div>
          </div>
          <div className="text-center mt-4 text-muted" style={{ fontSize: "0.85rem" }}>
            Copyright © 2026 FileNest. All rights reserved.
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
