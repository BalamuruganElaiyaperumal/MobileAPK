import { FaBox, FaUsers, FaShoppingCart, FaRupeeSign } from "react-icons/fa";

function Dashboard() {
  const cardStyle = {
    background: "#fff",
    borderRadius: "12px",
    padding: "20px",
    textAlign: "center",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f1f5f9",
        padding: "30px",
      }}
    >
      <h1
        style={{
          textAlign: "center",
          color: "#16a34a",
          marginBottom: "30px",
        }}
      >
        Market Management Dashboard
      </h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: "20px",
        }}
      >
        <div style={cardStyle}>
          <FaBox size={35} color="#2563eb" />
          <h3>Total Products</h3>
          <h2>120</h2>
        </div>

        <div style={cardStyle}>
          <FaUsers size={35} color="#16a34a" />
          <h3>Total Customers</h3>
          <h2>45</h2>
        </div>

        <div style={cardStyle}>
          <FaShoppingCart size={35} color="#f59e0b" />
          <h3>Total Orders</h3>
          <h2>30</h2>
        </div>

        <div style={cardStyle}>
          <FaRupeeSign size={35} color="#dc2626" />
          <h3>Total Sales</h3>
          <h2>₹50,000</h2>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;