import React, { useEffect } from "react";

function Toast({ text, setVisible }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, [setVisible]);

  return (
    <div className={`toast`}>
      <p>{text}</p>
    </div>
  );
}

export default Toast;
