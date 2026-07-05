import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/ClientDashboard.css";

function ClientDashboard() {
  const navigate = useNavigate();

  // Data States
  const [user, setUser] = useState(null);
  const [policies, setPolicies] = useState([]);
  const [claims, setClaims] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch current user
        const userRes = await api.get("/auth/me");
        setUser(userRes.data);

        // Fetch user policies
        const policiesRes = await api.get("/policy/my-policies");
        setPolicies(policiesRes.data);

        // Fetch user claims
        const claimsRes = await api.get("/claim/my-claims");
        setClaims(claimsRes.data);

        // Fetch insurance plans to match coverage amounts
        const plansRes = await api.get("/insurance/all");
        setPlans(plansRes.data);

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        if (error?.response?.status === 401) {
          alert("Please login first to view your dashboard.");
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleSupport = () => {
    alert("Need Help? Contact our 24/7 Support Desk:\n\nEmail: support@insurancefraudml.com\nPhone: 1800-FRAUD-ML\nWe typically respond within 1 hour.");
  };

  if (loading) {
    return <div className="loading-container">Loading Client Dashboard...</div>;
  }

  // Calculations
  const activePolicies = policies.filter(p => p.status === "Active");
  const pendingClaims = claims.filter(c => c.status === "Pending");
  const approvedClaims = claims.filter(c => c.status === "Approved");

  // Create plan lookup map
  const planMap = {};
  plans.forEach(plan => {
    planMap[plan.id] = plan;
  });

  const totalCoverage = activePolicies.reduce((sum, policy) => {
    const plan = planMap[policy.plan_id];
    return sum + (plan ? plan.coverage_amount : 0);
  }, 0);

  return (
    <div className="client-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <h2>Client Panel</h2>
        <ul>
          <li className="active" onClick={() => navigate("/client/dashboard")}>Dashboard</li>
          <li onClick={() => navigate("/client/plans")}>Browse Plans</li>
          <li onClick={() => navigate("/client/policies")}>My Policies</li>
          <li onClick={() => navigate("/client/apply-claim")}>Raise Claim</li>
          <li onClick={() => {
            const el = document.getElementById("recent-claims");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }}>My Claims</li>
          <li onClick={handleSupport}>Support</li>
          <li onClick={handleLogout}>Logout</li>
        </ul>
      </aside>

      {/* Main Content Area */}
      <main className="dashboard-content">
        <header className="dashboard-header">
          <p>Client Portal</p>
          <h1>Dashboard</h1>
          <p>Welcome Back, {user?.name || "Saish"} 👋</p>
        </header>

        {/* Stats Grid */}
        <div className="cards">
          <div className="card">
            <h3>Active Policies</h3>
            <p>{activePolicies.length}</p>
          </div>

          <div className="card">
            <h3>Pending Claims</h3>
            <p>{pendingClaims.length}</p>
          </div>

          <div className="card">
            <h3>Approved Claims</h3>
            <p>{approvedClaims.length}</p>
          </div>

          <div className="card">
            <h3>Total Coverage</h3>
            <p>₹{totalCoverage.toLocaleString("en-IN")}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <section className="quick-actions-section">
          <h2>Quick Actions</h2>
          <div className="quick-actions-buttons">
            <button className="action-btn" onClick={() => navigate("/client/plans")}>Buy Policy</button>
            <button className="action-btn" onClick={() => navigate("/client/apply-claim")}>Raise Claim</button>
          </div>
        </section>

        {/* Tables Section */}
        <div className="dashboard-tables-grid">
          {/* Active Policies Table */}
          <section className="recent-section">
            <h2>Active Policies</h2>
            <table>
              <thead>
                <tr>
                  <th>Policy ID</th>
                  <th>Vehicle Make</th>
                  <th>Category</th>
                  <th>Number</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {activePolicies.length > 0 ? (
                  activePolicies.map((policy) => (
                    <tr key={policy.id}>
                      <td>#{policy.id}</td>
                      <td>{policy.vehicle_make}</td>
                      <td>{policy.vehicle_category}</td>
                      <td>{policy.vehicle_number}</td>
                      <td>
                        <span className="status-badge active">
                          {policy.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", color: "#5b6b82" }}>
                      No active policies. Purchase one to get covered.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>

          {/* Recent Claims Table */}
          <section id="recent-claims" className="recent-section">
            <h2>Recent Claims</h2>
            <table>
              <thead>
                <tr>
                  <th>Claim ID</th>
                  <th>Accident Area</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {claims.length > 0 ? (
                  claims.map((claim) => (
                    <tr key={claim.id}>
                      <td>#{claim.id}</td>
                      <td>{claim.accident_area}</td>
                      <td>₹{Number(claim.claim_amount).toLocaleString("en-IN")}</td>
                      <td>
                        <span className={`status-badge ${claim.status.toLowerCase()}`}>
                          {claim.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" style={{ textAlign: "center", color: "#5b6b82" }}>
                      No claims raised yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>
        </div>
      </main>
    </div>
  );
}

export default ClientDashboard;