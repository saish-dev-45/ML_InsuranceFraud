import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function MyPolicies() {
  const navigate = useNavigate();
  const [policies, setPolicies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMyPolicies = async () => {
      try {
        const response = await api.get("/policy/my-policies");
        setPolicies(response.data || []);
      } catch (error) {
        console.error("Error fetching policies:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMyPolicies();
  }, []);

  return (
    <div className="policies-container" style={{ padding: "20px" }}>
      <h2>My Active Policies</h2>
      {isLoading ? (
        <p>Loading policies...</p>
      ) : policies.length === 0 ? (
        <p>No policies purchased yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "15px" }}>
          <thead>
            <tr style={{ background: "#f5f5f5", textAlign: "left" }}>
              <th style={{ padding: "10px" }}>Policy ID</th>
              <th style={{ padding: "10px" }}>Vehicle Number</th>
              <th style={{ padding: "10px" }}>Make</th>
              <th style={{ padding: "10px" }}>Driver Info</th>
              <th style={{ padding: "10px" }}>Marital Status</th>
              <th style={{ padding: "10px" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {policies.map((policy) => (
              <tr key={policy.id} style={{ borderBottom: "1px solid #ddd" }}>
                <td style={{ padding: "10px" }}>#{policy.id}</td>
                <td style={{ padding: "10px" }}>{policy.vehicle_number}</td>
                <td style={{ padding: "10px" }}>{policy.vehicle_make}</td>
                <td style={{ padding: "10px" }}>{policy.driver_age} Yrs / {policy.driver_sex}</td>
                <td style={{ padding: "10px" }}>{policy.driver_marital_status}</td>
                <td style={{ padding: "10px" }}>
                  <button onClick={() => navigate("/client/apply-claim")}>
                    File Claim
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default MyPolicies;