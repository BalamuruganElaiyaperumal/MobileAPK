import React from "react";

function Sales() {
  return (
    <div
      style={{
        padding: "20px",
        background: "#f8fafc",
        minHeight: "100vh",
      }}
    >
      <h2>Sales Entry</h2>

      <div
        style={{
          background: "#fff",
          padding: "20px",
          borderRadius: "10px",
          marginTop: "20px",
        }}
      >
        <div style={{ marginBottom: "15px" }}>
          <label>Customer Name</label>
          <input
            type="text"
            placeholder="Enter Customer Name"
            style={{
              width: "100%",
              padding: "10px",
              marginTop: "5px",
            }}
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>Product</label>
          <input
            type="text"
            placeholder="Search Product"
            style={{
              width: "100%",
              padding: "10px",
              marginTop: "5px",
            }}
          />
        </div>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginTop: "20px",
          }}
        >
          <thead>
            <tr>
              <th>Product</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>Rice</td>
              <td>2</td>
              <td>100</td>
              <td>200</td>
            </tr>
          </tbody>
        </table>

        <h3
          style={{
            marginTop: "20px",
            textAlign: "right",
          }}
        >
          Grand Total : ₹200
        </h3>

        <button
          style={{
            marginTop: "20px",
            padding: "10px 20px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
          }}
        >
          Save Order
        </button>
      </div>
    </div>
  );
}

export default Sales;