import { useState } from "react";
import api from "../services/api";
import { Link, useNavigate } from "react-router-dom";
import "../styles/signup.css";

function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSignup = async (event) => {
    event.preventDefault();

    try {
      const response = await api.post("/auth/signup", {
        name,
        email,
        password,
      });

      alert(response.data.message);
      navigate("/");
    } catch (error) {
      alert(error?.response?.data?.detail || "Signup Failed");
    }
  };

  return (
    <main className="auth-page signup-page">
      <section className="auth-panel" aria-labelledby="signup-title">
        <div className="auth-brand">
          <span className="auth-logo">IF</span>
          <span>Insurance Fraud ML</span>
        </div>

        <div className="auth-copy">
          <p className="auth-eyebrow">Start secure</p>
          <h1 id="signup-title">Create your account</h1>
          <p>Set up access to policy, claim, and fraud detection workflows.</p>
        </div>

        <form className="auth-form" onSubmit={handleSignup}>
          <label htmlFor="signup-name">Name</label>
          <input
            id="signup-name"
            type="text"
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label htmlFor="signup-email">Email</label>
          <input
            id="signup-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="signup-password">Password</label>
          <input
            id="signup-password"
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Create account</button>
        </form>

        <p className="auth-switch">
          Already registered? <Link to="/">Login</Link>
        </p>
      </section>
    </main>
  );
}

export default Signup;
