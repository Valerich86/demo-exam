import React, { useEffect } from "react";
import { motion } from "framer-motion";

function Toast({ text, setVisible }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, [setVisible]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 0.5 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: "easeIn" }}
      className={`toast`}
    >
      <motion.div
        initial={{ y: 0, scale: 1 }}
        animate={{ y: "-10vh", scale: 1.3 }}
        transition={{ duration: 3 }}
      >
        {text}
      </motion.div>
    </motion.div>
  );
}

export default Toast;
