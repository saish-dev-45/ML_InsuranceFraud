import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/Home.css";

function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    let isActive = true;

    api
      .get("/auth/me")
      .then((response) => {
        if (isActive) {
          setUser(response.data);
        }
      })
      .catch(() => {
        if (isActive) {
          setUser(null);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      navigate("/");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="home-page">
      <nav className="navbar">
        <div className="logo">Insurance Fraud ML</div>

        <ul>
          <li onClick={() => navigate("/")}>Home</li>

          <li onClick={() => navigate("/client/plans")}>
            View Insurance Plans
          </li>

          {user && (
            <>
              <li onClick={() => navigate("/client/policies")}>My Policies</li>

              <li onClick={() => navigate("/client/apply-claim")}>
                Apply For Claim
              </li>
            </>
          )}

          
        </ul>

        <div className="nav-buttons">
          {user ? (
            <>
              <span className="username">Welcome, {user.name}</span>

              <button
                type="button"
                onClick={() => {
                  if (user.role === "admin") {
                    navigate("/admin/dashboard");
                  } else {
                    navigate("/client/dashboard");
                  }
                }}
              >
                Dashboard
              </button>

              <button type="button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">
                <button type="button">Login</button>
              </Link>

              <Link to="/signup">
                <button type="button">Sign Up</button>
              </Link>
            </>
          )}
        </div>
      </nav>

      <section className="hero">
        <div className="hero-text">
          <h1>Smart Vehicle Insurance Powered</h1>

          <p>
            Buy insurance, raise claims, and track approvals with smart fraud
            detection.
          </p>

          <Link to="/signup">
            <button type="button">Get Started</button>
          </Link>
        </div>
      </section>

      <section className="features">
        <div className="feature-card">
          <span className="feature-icon">01</span>
          <h3>Vehicle Insurance</h3>
          <p>Multiple insurance plans for different vehicles.</p>
        </div>

        <div className="feature-card">
          <span className="feature-icon">02</span>
          <h3>AI Fraud Detection</h3>
          <p>Machine learning helps detect suspicious claims.</p>
        </div>

        <div className="feature-card">
          <span className="feature-icon">03</span>
          <h3>Fast Claims</h3>
          <p>Submit and track claims online in real time.</p>
        </div>
      </section>
    </div>
  );
}

export default Home;
