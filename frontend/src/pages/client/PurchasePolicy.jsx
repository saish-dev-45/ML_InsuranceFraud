import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import "../../styles/PurchasePolicy.css";

function PurchasePolicy() {
  const navigate = useNavigate();
  const { planId } = useParams();

  // Existing Core Car States
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleMake, setVehicleMake] = useState("");
  const [vehiclePrice, setVehiclePrice] = useState("");
  const [vehicleAge, setVehicleAge] = useState("");

  // 🆕 New Demographic States Required for the Back-End ML Pipeline
  const [driverSex, setDriverSex] = useState("");
  const [driverMaritalStatus, setDriverMaritalStatus] = useState("");
  const [driverAge, setDriverAge] = useState("");

  const handlePurchase = async (e) => {
    e.preventDefault();

    try {
      // POST Body fully synchronized with your updated backend Pydantic Schema!
      const response = await api.post("/policy/purchase", {
        plan_id: Number(planId),
        vehicle_number: vehicleNumber,
        vehicle_make: vehicleMake,
        vehicle_price: Number(vehiclePrice),
        vehicle_age: Number(vehicleAge),
        driver_sex: driverSex,                         // 🆕 Added
        driver_marital_status: driverMaritalStatus,   // 🆕 Added
        driver_age: Number(driverAge),                 // 🆕 Added
      });

      alert(response.data.message);
      navigate("/client/policies");
    } catch (error) {
      console.error("Policy purchase execution failed:", error);
      const backendError = error?.response?.data?.detail;
      alert(backendError || "Purchase Failed");
    }
  };

  return (
    <div className="purchase-container">
      <header className="purchase-header">
        <p>Policy details</p>
        <h1>Purchase Insurance Policy</h1>
      </header>

      <form className="purchase-form" onSubmit={handlePurchase}>
        <div className="purchase-field">
          <label htmlFor="vehicle-number">Vehicle Number</label>
          <input
            id="vehicle-number"
            type="text"
            placeholder="MH 01 AB 1234"
            value={vehicleNumber}
            onChange={(e) => setVehicleNumber(e.target.value)}
            required
          />
        </div>

        <div className="purchase-field">
          <label htmlFor="vehicle-make">Vehicle Make</label>
          <input
            id="vehicle-make"
            type="text"
            placeholder="Honda, Hyundai, Tata"
            value={vehicleMake}
            onChange={(e) => setVehicleMake(e.target.value)}
            required
          />
        </div>

        <div className="purchase-field">
          <label htmlFor="vehicle-price">Vehicle Price (INR)</label>
          <input
            id="vehicle-price"
            type="number"
            placeholder="650000"
            value={vehiclePrice}
            onChange={(e) => setVehiclePrice(e.target.value)}
            min="0"
            required
          />
        </div>

        <div className="purchase-field">
          <label htmlFor="vehicle-age">Vehicle Age (Years)</label>
          <input
            id="vehicle-age"
            type="number"
            placeholder="3"
            value={vehicleAge}
            onChange={(e) => setVehicleAge(e.target.value)}
            min="0"
            required
          />
        </div>

        {/* 🆕 NEW FIELD: DRIVER SEX SELECTOR */}
        <div className="purchase-field">
          <label htmlFor="driver-sex">Driver Sex</label>
          <select
            id="driver-sex"
            value={driverSex}
            onChange={(e) => setDriverSex(e.target.value)}
            required
          >
            <option value="" disabled>Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>

        {/* 🆕 NEW FIELD: MARITAL STATUS SELECTOR */}
        <div className="purchase-field">
          <label htmlFor="driver-marital-status">Marital Status</label>
          <select
            id="driver-marital-status"
            value={driverMaritalStatus}
            onChange={(e) => setDriverMaritalStatus(e.target.value)}
            required
          >
            <option value="" disabled>Select Status</option>
            <option value="Single">Single</option>
            <option value="Married">Married</option>
            <option value="Widow">Widow</option>
            <option value="Divorced">Divorced</option>
          </select>
        </div>

        {/* 🆕 NEW FIELD: DRIVER AGE */}
        <div className="purchase-field">
          <label htmlFor="driver-age">Driver Age</label>
          <input
            id="driver-age"
            type="number"
            placeholder="35"
            value={driverAge}
            onChange={(e) => setDriverAge(e.target.value)}
            min="16"
            max="100"
            required
          />
        </div>

        <button type="submit">Purchase Policy</button>
      </form>
    </div>
  );
}

export default PurchasePolicy;