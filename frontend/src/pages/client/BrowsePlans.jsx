import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/BrowsePlans.css";

function BrowsePlans() {
  const [plans, setPlans] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await api.get("/insurance/all");

        setPlans(response.data);
      } catch (error) {
        console.log(error);
      }
    };

    fetchPlans();
  }, []);

  return (
    <div className="browse-plans-page">
      <header className="browse-plans-header">
        <p>Choose your coverage</p>
        <h1>Available Insurance Plans</h1>
      </header>

      <div className="plans-container">
        {plans.map((plan) => (
          <div key={plan.id} className="plan-card">
            <div className="plan-card-header">
              <h2>{plan.plan_name}</h2>
              <span>{plan.policy_type}</span>
            </div>

            <p className="plan-description">{plan.description}</p>

            <div className="plan-details">
              <p>
                <span>Vehicle</span>
                {plan.vehicle_category}
              </p>

              <p>
                <span>Premium</span>
                Rs. {plan.premium_amount}
              </p>

              <p>
                <span>Coverage</span>
                Rs. {plan.coverage_amount}
              </p>

              <p>
                <span>Deductible</span>
                Rs. {plan.deductible}
              </p>
            </div>

            <button onClick={() => navigate(`/client/purchase/${plan.id}`)}>
              Purchase Insurance
            </button>
          </div>
        ))}

        {plans.length === 0 && (
          <div className="plans-empty">
            <h2>No plans available</h2>
            <p>Insurance plans will appear here when they are added.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default BrowsePlans;
