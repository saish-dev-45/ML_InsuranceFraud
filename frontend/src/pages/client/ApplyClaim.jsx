import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/applyClaim.css";

function ApplyClaim() {
  const navigate = useNavigate();

  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);

  const [policyId, setPolicyId] = useState("");
  const [accidentArea, setAccidentArea] = useState("Urban");
  const [fault, setFault] = useState("Policy Holder");
  const [policeReportFiled, setPoliceReportFiled] = useState("No");
  const [witnessPresent, setWitnessPresent] = useState("No");
  const [numberOfSuppliments, setNumberOfSuppliments] = useState("none");
  const [daysPolicyClaim, setDaysPolicyClaim] = useState("");
  const [claimAmount, setClaimAmount] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    const fetchPolicies = async () => {
      try {
        const response = await api.get("/policy/my-policies");
        setPolicies(response.data);
        if (response.data && response.data.length > 0) {
          setPolicyId(response.data[0].id.toString());
        }
      } catch (error) {
        console.error("Error fetching policies:", error);
        if (error?.response?.status === 401) {
          alert("Please login first to apply for a claim.");
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPolicies();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!policyId) {
      alert("Please select a policy.");
      return;
    }

    try {
      const response = await api.post("/claim/raise", {
        policy_id: Number(policyId),
        accident_area: accidentArea,
        fault: fault,
        police_report_filed: policeReportFiled,
        witness_present: witnessPresent,
        number_of_suppliments: numberOfSuppliments,
        days_policy_claim: Number(daysPolicyClaim),
        claim_amount: Number(claimAmount),
        description: description,
      });

      alert(response.data.message || "Claim Raised Successfully");
      navigate("/client/policies");
    } catch (error) {
      console.error("Error submitting claim:", error);
      alert(error?.response?.data?.detail || "Failed to submit claim. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="claim-container">
        <header className="claim-header">
          <p>Processing</p>
          <h1>Loading Your Policies...</h1>
        </header>
      </div>
    );
  }

  return (
    <div className="claim-container">
      <header className="claim-header">
        <p>File a claim</p>
        <h1>Apply for Insurance Claim</h1>
      </header>

      <form className="claim-form" onSubmit={handleSubmit}>
        {policies.length === 0 ? (
          <div className="claim-empty-state">
            <h3>No Active Policies Found</h3>
            <p>You must have an active policy to raise a claim.</p>
            <button type="button" onClick={() => navigate("/client/plans")}>
              Browse Insurance Plans
            </button>
          </div>
        ) : (
          <>
            <div className="claim-field">
              <label htmlFor="policy-select">Select Policy</label>
              <select
                id="policy-select"
                value={policyId}
                onChange={(e) => setPolicyId(e.target.value)}
                required
              >
                {policies.map((policy) => (
                  <option key={policy.id} value={policy.id}>
                    Policy #{policy.id} - Make: {policy.vehicle_make} ({policy.vehicle_number})
                  </option>
                ))}
              </select>
            </div>

            <div className="claim-field">
              <label htmlFor="accident-area">Accident Area</label>
              <select
                id="accident-area"
                value={accidentArea}
                onChange={(e) => setAccidentArea(e.target.value)}
                required
              >
                <option value="Urban">Urban</option>
                <option value="Rural">Rural</option>
              </select>
            </div>

            <div className="claim-field">
              <label htmlFor="fault">Fault</label>
              <select
                id="fault"
                value={fault}
                onChange={(e) => setFault(e.target.value)}
                required
              >
                <option value="Policy Holder">Policy Holder</option>
                <option value="Third Party">Third Party</option>
              </select>
            </div>

            <div className="claim-field">
              <label htmlFor="police-report-filed">Police Report Filed</label>
              <select
                id="police-report-filed"
                value={policeReportFiled}
                onChange={(e) => setPoliceReportFiled(e.target.value)}
                required
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>

            <div className="claim-field">
              <label htmlFor="witness-present">Witness Present</label>
              <select
                id="witness-present"
                value={witnessPresent}
                onChange={(e) => setWitnessPresent(e.target.value)}
                required
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>

            <div className="claim-field">
              <label htmlFor="supplements">Number of Supplements</label>
              <select
                id="supplements"
                value={numberOfSuppliments}
                onChange={(e) => setNumberOfSuppliments(e.target.value)}
                required
              >
                <option value="none">None</option>
                <option value="1 to 2">1 to 2</option>
                <option value="3 to 5">3 to 5</option>
                <option value="more than 5">More than 5</option>
              </select>
            </div>

            <div className="claim-field">
              <label htmlFor="days-policy-claim">Days from Policy to Claim</label>
              <input
                id="days-policy-claim"
                type="number"
                placeholder="Number of days"
                value={daysPolicyClaim}
                onChange={(e) => setDaysPolicyClaim(e.target.value)}
                min="0"
                required
              />
            </div>

            <div className="claim-field">
              <label htmlFor="claim-amount">Claim Amount (Rs.)</label>
              <input
                id="claim-amount"
                type="number"
                placeholder="Enter claim amount"
                value={claimAmount}
                onChange={(e) => setClaimAmount(e.target.value)}
                min="0"
                required
              />
            </div>

            <div className="claim-field full-width">
              <label htmlFor="description">Accident Description</label>
              <textarea
                id="description"
                placeholder="Provide details about the accident..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <button type="submit">Submit Claim</button>
          </>
        )}
      </form>
    </div>
  );
}

export default ApplyClaim;