import { useNavigate } from "react-router-dom";
import "../../styles/AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <div className="admin-container">
      <aside className="sidebar">
        <h2>Insurance Admin</h2>

        <ul>
          <li onClick={() => navigate("/admin/plans")}>
            Insurance Plans
          </li>
{/* 
          <li onClick={() => navigate("/admin/policies")}>
            Policies
          </li> */}

          <li onClick={() => navigate("/admin/claims")}>
            Claims
          </li>
{/* 
          <li onClick={() => navigate("/admin/fraud-check")}>
            Fraud Detection
          </li> */}

          {/* <li onClick={() => navigate("/admin/users")}>
            Users
          </li> */}
{/* 
          <li onClick={() => navigate("/admin/analytics")}>
            Analytics
          </li> */}
        </ul>
      </aside>

      <main className="dashboard-content">
        <h1>Admin Dashboard</h1>

        <div className="cards">
          <div className="card">
            <h3>Total Policies</h3>
            <p>125</p>
          </div>

          <div className="card">
            <h3>Active Claims</h3>
            <p>28</p>
          </div>

          <div className="card">
            <h3>Fraud Alerts</h3>
            <p>7</p>
          </div>

          <div className="card">
            <h3>Registered Users</h3>
            <p>312</p>
          </div>
        </div>

        <div className="recent-section">
          <h2>Recent Claims</h2>

          <table>
            <thead>
              <tr>
                <th>Claim ID</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>101</td>
                <td>Jay</td>
                <td>₹50,000</td>
                <td>Pending</td>
              </tr>

              <tr>
                <td>102</td>
                <td>Saish</td>
                <td>₹20,000</td>
                <td>Approved</td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;