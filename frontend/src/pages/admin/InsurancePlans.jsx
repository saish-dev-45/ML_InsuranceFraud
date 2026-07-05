import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/InsurancePlans.css";

const emptyPlan = {
  plan_name: "",
  vehicle_category: "",
  premium_amount: "",
  coverage_amount: "",
  deductible: "",
  policy_type: "",
  description: "",
};

function InsurancePlans() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [formData, setFormData] = useState(emptyPlan);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingPlanId, setDeletingPlanId] = useState(null);
  const [message, setMessage] = useState("");

  const totalCoverage = useMemo(() => {
    return plans.reduce((sum, plan) => sum + Number(plan.coverage_amount || 0), 0);
  }, [plans]);

  const averagePremium = useMemo(() => {
    if (!plans.length) {
      return 0;
    }

    const total = plans.reduce((sum, plan) => sum + Number(plan.premium_amount || 0), 0);
    return Math.round(total / plans.length);
  }, [plans]);

  const fetchPlans = async () => {
    const response = await api.get("/insurance/all");
    return response.data || [];
  };

  const loadPlans = async () => {
    try {
      setIsLoading(true);
      const nextPlans = await fetchPlans();
      setPlans(nextPlans);
    } catch (error) {
      setMessage(error?.response?.data?.detail || "Unable to load insurance plans.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let isActive = true;

    fetchPlans()
      .then((nextPlans) => {
        if (isActive) {
          setPlans(nextPlans);
        }
      })
      .catch((error) => {
        if (isActive) {
          setMessage(error?.response?.data?.detail || "Unable to load insurance plans.");
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const formatAmount = (value) => {
    const amount = Number(value || 0);
    return `INR ${amount.toLocaleString("en-IN")}`;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setIsSaving(true);

    const payload = {
      ...formData,
      premium_amount: Number(formData.premium_amount),
      coverage_amount: Number(formData.coverage_amount),
      deductible: Number(formData.deductible),
    };

    try {
      const response = await api.post("/insurance/create", payload);
      setMessage(response.data?.message || "Plan added successfully.");
      setFormData(emptyPlan);
      await loadPlans();
    } catch (error) {
      setMessage(error?.response?.data?.detail || "Could not add this plan.");
    } finally {
      setIsSaving(false);
    }
  };

  const deletePlan = async (plan) => {
    const shouldDelete = window.confirm(
      `Delete "${plan.plan_name}" from insurance plans?`
    );

    if (!shouldDelete) {
      return;
    }

    setMessage("");
    setDeletingPlanId(plan.id);

    try {
      const response = await api.delete(`/insurance/${plan.id}`);
      setPlans((currentPlans) => (
        currentPlans.filter((currentPlan) => currentPlan.id !== plan.id)
      ));
      setMessage(response.data?.message || "Plan deleted successfully.");
    } catch (error) {
      setMessage(error?.response?.data?.detail || "Could not delete this plan.");
    } finally {
      setDeletingPlanId(null);
    }
  };

  return (
    <div className="admin-container insurance-page">
      <aside className="sidebar">
        <h2>Insurance Admin</h2>

        <ul>
          <li onClick={() => navigate("/admin/dashboard")}>Dashboard</li>
          <li className="active">Insurance Plans</li>
          <li onClick={() => navigate("/admin/policies")}>Policies</li>
          <li onClick={() => navigate("/admin/claims")}>Claims</li>
          <li onClick={() => navigate("/admin/fraud-check")}>Fraud Detection</li>
          <li onClick={() => navigate("/admin/users")}>Users</li>
          <li onClick={() => navigate("/admin/analytics")}>Analytics</li>
        </ul>
      </aside>

      <main className="insurance-content">
        <div className="insurance-header">
          <div>
            <p className="page-kicker">Plan management</p>
            <h1>Insurance Plans</h1>
            <p>
              Create and review vehicle insurance plans used by the policy team.
            </p>
          </div>

          <button type="button" onClick={loadPlans}>
            Refresh
          </button>
        </div>

        <section className="plan-summary" aria-label="Insurance plan summary">
          <div>
            <span>Total plans</span>
            <strong>{plans.length}</strong>
          </div>

          <div>
            <span>Average premium</span>
            <strong>{formatAmount(averagePremium)}</strong>
          </div>

          <div>
            <span>Total coverage</span>
            <strong>{formatAmount(totalCoverage)}</strong>
          </div>
        </section>

        <section className="plan-workspace">
          <form className="plan-form" onSubmit={handleSubmit}>
            <div className="section-title">
              <h2>Add new plan</h2>
              <p>Keep the values clear so they are easy to compare later.</p>
            </div>

            <div className="form-grid">
              <label>
                Plan name
                <input
                  name="plan_name"
                  type="text"
                  placeholder="Comprehensive Plus"
                  value={formData.plan_name}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Vehicle category
                <select
                  name="vehicle_category"
                  value={formData.vehicle_category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select category</option>
                  <option value="Two Wheeler">Two Wheeler</option>
                  <option value="Car">Car</option>
                  <option value="Commercial Vehicle">Commercial Vehicle</option>
                  <option value="Heavy Vehicle">Heavy Vehicle</option>
                </select>
              </label>

              <label>
                Premium amount
                <input
                  name="premium_amount"
                  type="number"
                  min="0"
                  placeholder="12000"
                  value={formData.premium_amount}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Coverage amount
                <input
                  name="coverage_amount"
                  type="number"
                  min="0"
                  placeholder="500000"
                  value={formData.coverage_amount}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Deductible
                <input
                  name="deductible"
                  type="number"
                  min="0"
                  placeholder="2500"
                  value={formData.deductible}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Policy type
                <select
                  name="policy_type"
                  value={formData.policy_type}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select type</option>
                  <option value="Third Party">Third Party</option>
                  <option value="Comprehensive">Comprehensive</option>
                  <option value="Own Damage">Own Damage</option>
                </select>
              </label>

              <label className="full-field">
                Description
                <textarea
                  name="description"
                  rows="4"
                  placeholder="Short note about coverage, exclusions, or ideal customer."
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            {message && <p className="form-message">{message}</p>}

            <button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Add plan"}
            </button>
          </form>

          <section className="plans-table-section">
            <div className="section-title">
              <h2>Available plans</h2>
              <p>{isLoading ? "Loading plans..." : `${plans.length} plans in the system`}</p>
            </div>

            <div className="plans-table-wrap">
              <table className="plans-table">
                <thead>
                  <tr>
                    <th>Plan</th>
                    <th>Vehicle</th>
                    <th>Policy</th>
                    <th>Premium</th>
                    <th>Coverage</th>
                    <th>Deductible</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {!isLoading && plans.length === 0 && (
                    <tr>
                      <td colSpan="7" className="empty-state">
                        No insurance plans have been added yet.
                      </td>
                    </tr>
                  )}

                  {plans.map((plan) => (
                    <tr key={plan.id || plan.plan_name}>
                      <td>
                        <strong>{plan.plan_name}</strong>
                        <span>{plan.description}</span>
                      </td>
                      <td>{plan.vehicle_category}</td>
                      <td>{plan.policy_type}</td>
                      <td>{formatAmount(plan.premium_amount)}</td>
                      <td>{formatAmount(plan.coverage_amount)}</td>
                      <td>{formatAmount(plan.deductible)}</td>
                      <td>
                        <button
                          className="delete-plan-button"
                          type="button"
                          onClick={() => deletePlan(plan)}
                          disabled={deletingPlanId === plan.id}
                        >
                          {deletingPlanId === plan.id ? "Deleting..." : "Delete"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}

export default InsurancePlans;
