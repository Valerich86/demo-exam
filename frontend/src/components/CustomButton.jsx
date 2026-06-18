import React from "react";

function CustomButton({
  text,
  onClick,
  disabled = false,
  isLoading = false,
  type = "button",
  color = "default",
  width = "100%"
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`btn-${color}`}
      type={type}
      style={{width: width, display: "flex", justifyContent: "center", alignItems: "center"}}
    >
      {!isLoading ? text : <div className="spinner"></div>}
    </button>
  );
}

export default CustomButton;
