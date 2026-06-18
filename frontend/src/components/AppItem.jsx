import React, { useState } from "react";
import { AnimatePresence } from "framer-motion";
import CustomButton from "./CustomButton";
import Toast from "./Toast";

export const AppItem = ({ app, statuses, setRefresh }) => {
  const [statusId, setStatusId] = useState(app.status_id);
  const [btnDisabled, setBtnDisabled] = useState(true);
  const [showToast, setShowToast] = useState(false);

  const onChangeStatus = (newStatus) => {
    setStatusId(newStatus);
    setBtnDisabled(false);
  };

  const handleUpdateStatus = async () => {
    try {
      const response = await fetch(`/api/admin/applications/${app.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status_id: statusId }),
      });
      if (response.ok) {
        setBtnDisabled(true);
        setShowToast(true);
        setRefresh(prev => !prev);
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <tr key={app.id}>
      <td style={{ textAlign: "center" }}>{app.id}</td>
      <td>{app.user_login}</td>
      <td>{app.course_name}</td>
      <td>{new Date(app.start_date).toLocaleDateString()}</td>
      <td>{app.payment_method}</td>
      <td>
        <select
          value={statusId}
          onChange={(e) => onChangeStatus(e.target.value)}
        >
          {statuses.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </td>
      <td>
        <CustomButton
          text={"✓"}
          onClick={handleUpdateStatus}
          disabled={btnDisabled}
          width="34px"
          color="success"
        />
      </td>
      <AnimatePresence>
        {showToast && (
          <Toast
            text={`Статус заявки ID=${app.id} изменён`}
            setVisible={setShowToast}
          />
        )}
      </AnimatePresence>
    </tr>
  );
};
