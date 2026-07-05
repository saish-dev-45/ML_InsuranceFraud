import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/Signup";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminClaims from "./pages/admin/AdminClaims";
import FraudCheck from "./pages/admin/FraudCheck";
import InsurancePlans from "./pages/admin/InsurancePlans";
import ClientDashboard from "./pages/client/ClientDashboard";
import Home from "./pages/client/Home";
import BrowsePlans from "./pages/client/BrowsePlans";
import PurchasePolicy from "./pages/client/PurchasePolicy";
import MyPolicies from "./pages/client/MyPolicies";
import ApplyClaim from "./pages/client/ApplyClaim";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/claims" element={<AdminClaims />} />
        <Route path="/admin/fraud-check" element={<FraudCheck />} />
        <Route path="/client/dashboard" element={<ClientDashboard />} />
        <Route path="/admin/plans" element={<InsurancePlans />} />
        <Route path="/client/plans" element={<BrowsePlans />} />
        <Route path="/client/purchase/:planId" element={<PurchasePolicy />} />
        <Route path="/client/policies" element={<MyPolicies />} />
        {/* // Change this line inside your App() component: */}
        <Route path="/client/apply-claim" element={<ApplyClaim />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
