import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/AdminClaims.css";

function AdminClaims() {
  const navigate = useNavigate();
  const [claims, setClaims] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

  const pendingCount = useMemo(
    () => claims.filter((claim) => claim.status === "Pending").length,
    [claims]
  );

  const approvedCount = useMemo(
    () => claims.filter((claim) => claim.status === "Approved").length,
    [claims]
  );

  const totalAmount = useMemo(
    () => claims.reduce((sum, claim) => sum + Number(claim.claim_amount || 0), 0),
    [claims]
  );

  const fetchClaims = async () => {
    const response = await api.get("/claim/all");
    return response.data || [];
  };

  const loadClaims = async () => {
    try {
      setIsLoading(true);
      setMessage("");
      const nextClaims = await fetchClaims();
      setClaims(nextClaims);
    } catch (error) {
      const detail = error?.response?.data?.detail;

      if (error?.response?.status === 401) {
        setMessage("Please log in as an admin to view claims.");
        navigate("/login");
        return;
      }

      if (error?.response?.status === 403) {
        setMessage("Admin access is required to view all claims.");
        return;
      }

      setMessage(detail || "Unable to load claims.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let isActive = true;

    fetchClaims()
      .then((nextClaims) => {
        if (isActive) {
          setClaims(nextClaims);
        }
      })
      .catch((error) => {
        if (!isActive) return;
        const detail = error?.response?.data?.detail;

        if (error?.response?.status === 401) {
          setMessage("Please log in as an admin to view claims.");
          navigate("/login");
          return;
        }

        if (error?.response?.status === 403) {
          setMessage("Admin access is required to view all claims.");
          return;
        }

        setMessage(detail || "Unable to load claims.");
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [navigate]);

  const handleStatusChange = async (claimId, newStatus) => {
    try {
      await api.put(`/claim/${claimId}/status?status=${newStatus}`);
      setClaims((prevClaims) =>
        prevClaims.map((claim) =>
          claim.id === claimId ? { ...claim, status: newStatus } : claim
        )
      );
    } catch (error) {
      console.error("Failed to alter system status:", error);
      alert(error?.response?.data?.detail || "Could not update status.");
    }
  };

  const formatAmount = (value) => {
    const amount = Number(value || 0);
    return `INR ${amount.toLocaleString("en-IN")}`;
  };

  const getStatusClass = (status) => (status || "pending").toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="admin-container claims-page">
      <aside className="sidebar">
        <h2>Insurance Admin</h2>

        <ul>
          <li onClick={() => navigate("/admin/dashboard")}>Dashboard</li>
          <li onClick={() => navigate("/admin/plans")}>Insurance Plans</li>
          <li onClick={() => navigate("/admin/policies")}>Policies</li>
          <li className="active">Claims</li>
          <li onClick={() => navigate("/admin/fraud-check")}>Fraud Detection</li>
          <li onClick={() => navigate("/admin/users")}>Users</li>
          <li onClick={() => navigate("/admin/analytics")}>Analytics</li>
        </ul>
      </aside>

      <main className="claims-content">
        <div className="claims-header">
          <div>
            <p className="page-kicker">Claims management</p>
            <h1>All Claims</h1>
            <p>Review every claim submitted by clients from the backend.</p>
          </div>

          <button type="button" onClick={loadClaims}>
            Refresh
          </button>
        </div>

        <section className="claims-summary" aria-label="Claims summary">
          <div>
            <span>Total claims</span>
            <strong>{claims.length}</strong>
          </div>

          <div>
            <span>Pending</span>
            <strong>{pendingCount}</strong>
          </div>

          <div>
            <span>Approved</span>
            <strong>{approvedCount}</strong>
          </div>

          <div>
            <span>Total amount</span>
            <strong>{formatAmount(totalAmount)}</strong>
          </div>
        </section>

        <section className="claims-table-section">
          <h2>Claims list</h2>
          <p className="section-subtitle">
            {isLoading ? "Loading claims..." : `${claims.length} claims in the system`}
          </p>

          {message && <p className="claims-message">{message}</p>}

          <div className="claims-table-wrap">
            <table className="claims-table">
              <thead>
                <tr>
                  <th>Claim ID</th>
                  <th>Policy ID</th>
                  <th>Accident Area</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Details</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {!isLoading && claims.length === 0 && (
                  <tr>
                    <td colSpan="7" className="claims-empty">
                      No claims have been submitted yet.
                    </td>
                  </tr>
                )}

                {claims.map((claim) => (
                  <tr key={claim.id}>
                    <td>
                      <strong>#{claim.id}</strong>
                    </td>
                    <td>#{claim.policy_id}</td>
                    <td>{claim.accident_area}</td>
                    <td>{formatAmount(claim.claim_amount)}</td>
                    <td>
                      <span className={`claim-status ${getStatusClass(claim.status)}`}>
                        {claim.status}
                      </span>
                    </td>
                    <td>
                      <span>{claim.description || "No description"}</span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                        <select
                          className="status-updater-dropdown"
                          value={claim.status}
                          onChange={(e) => handleStatusChange(claim.id, e.target.value)}
                          style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid #ccc" }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Approved">Approved</option>
                          <option value="Rejected">Rejected</option>
                          <option value="Under Audit">Under Audit</option>
                        </select>

                        <Link
                          className="fraud-check-link"
                          to={`/admin/fraud-check?claimId=${claim.id}`}
                        >
                          Fraud Check
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminClaims;