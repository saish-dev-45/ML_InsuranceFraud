import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";

function FraudCheck() {
  const navigate = useNavigate();
  const location = useLocation();

  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

  const [result, setResult] = useState(null);

  const claimId = new URLSearchParams(location.search).get("claimId");

  useEffect(() => {
    fetchClaim();
  }, []);

  const fetchClaim = async () => {
    try {
      const response = await api.get(`/claim/${claimId}`);

      setClaim(response.data);

      // If already assessed, show previous result
      if (
        response.data.ml_prediction &&
        response.data.ml_prediction !== "Not Assessed"
      ) {
        setResult({
          prediction: response.data.ml_prediction,
          fraud_probability: response.data.fraud_probability,
        });
      }
    } catch (error) {
      console.error(error);

      if (error.response?.status === 401) {
        alert("Please login as admin.");
        navigate("/login");
        return;
      }

      if (error.response?.status === 403) {
        alert("Admin access required.");
        navigate("/admin/dashboard");
        return;
      }

      alert(error.response?.data?.detail || "Unable to load claim.");
    } finally {
      setLoading(false);
    }
  };

  const runFraudCheck = async () => {
    try {
      setRunning(true);

      const response = await api.post(`/claim/admin/fraud-check/${claimId}`);

      setResult(response.data);

      // Update claim locally
      setClaim((prev) => ({
        ...prev,
        ml_prediction: response.data.prediction,
        fraud_probability: response.data.fraud_probability,
      }));
    } catch (error) {
      console.error(error);

      alert(error.response?.data?.detail || "Fraud assessment failed.");
    } finally {
      setRunning(false);
    }
  };

  if (loading) {
    return <div style={{ padding: "40px" }}>Loading claim...</div>;
  }

  if (!claim) {
    return <div style={{ padding: "40px" }}>Claim not found.</div>;
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f5f7fb",
        padding: "40px",
      }}
    >
      <div
        style={{
          maxWidth: "900px",
          margin: "0 auto",
          background: "#fff",
          borderRadius: "16px",
          padding: "30px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
        }}
      >
        <h1
          style={{
            marginBottom: "10px",
          }}
        >
          Fraud Audit Matrix: Case #{claim.id}
        </h1>

        <p>
          Assess submitted claims using the deployed XGBoost fraud detection
          engine.
        </p>

        <hr
          style={{
            margin: "25px 0",
          }}
        />

        <div
          style={{
            display: "grid",
            gap: "20px",
          }}
        >
          <div>
            <strong>Associated Policy:</strong>
            <br />#{claim.policy_id}
          </div>

          <div>
            <strong>Accident Location Area:</strong>
            <br />
            {claim.accident_area}
          </div>

          <div>
            <strong>Claimed Gross Sum:</strong>
            <br />
            INR {Number(claim.claim_amount).toLocaleString("en-IN")}
          </div>

          <div>
            <strong>Client Claim Description:</strong>

            <div
              style={{
                marginTop: "10px",
                padding: "15px",
                background: "#f8fafc",
                borderRadius: "10px",
              }}
            >
              {claim.description || "No description provided."}
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: "30px",
          }}
        >
          {result ? (
            <>
              <div
                style={{
                  padding: "20px",
                  borderRadius: "12px",
                  background:
                    result.prediction === "Flagged for Investigation"
                      ? "#fff4f4"
                      : "#f3fff4",
                }}
              >
                <h3>Fraud Assessment Result</h3>

                <p>
                  <strong>Fraud Probability:</strong> {result.fraud_probability}
                </p>

                <p>
                  <strong>Assessment:</strong>{" "}
                  {result.prediction === "Flagged for Investigation"
                    ? "⚠️ Flagged for Investigation"
                    : "✅ Clean"}
                </p>
              </div>
            </>
          ) : (
            <button
              onClick={runFraudCheck}
              disabled={running}
              style={{
                padding: "14px 24px",
                border: "none",
                borderRadius: "10px",
                background: "#2563eb",
                color: "white",
                cursor: "pointer",
                fontSize: "16px",
              }}
            >
              {running ? "Running ML Model..." : "Run ML Fraud Detection"}
            </button>
          )}
        </div>
        {result?.explanations?.length > 0 && (
          <div style={{ marginTop: "20px" }}>
            <h3>Why was this prediction made?</h3>

            <ul>
              {result.explanations.map((reason, index) => (
                <li key={index}>⚠️ {reason}</li>
              ))}
            </ul>
          </div>
        )}

        <button
          onClick={() => navigate("/admin/claims")}
          style={{
            marginTop: "25px",
            padding: "12px 20px",
            border: "1px solid #ccc",
            borderRadius: "8px",
            background: "white",
            cursor: "pointer",
          }}
        >
          ← Back to Claims
        </button>
      </div>
    </div>
  );
}

export default FraudCheck;
