import { useNavigate } from "react-router-dom";

function BackButton() {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/home", {
        replace: true,
      });
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      style={{
        border: "none",
        background: "#ffffff",
        padding: "10px 16px",
        borderRadius: "8px",
        cursor: "pointer",
        fontSize: "14px",
        fontWeight: "600",
        color: "#333",
        boxShadow:
          "0 2px 8px rgba(0,0,0,0.10)",
        display: "flex",
        alignItems: "center",
        gap: "6px",
      }}
    >
      ← Back
    </button>
  );
}

export default BackButton;