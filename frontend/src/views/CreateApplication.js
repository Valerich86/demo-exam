import React, { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import Toast from "../components/Toast";
import CustomButton from "../components/CustomButton";
import Headline from "../components/Headline";

export default function CreateApplication() {
  const redirect = useNavigate();
  const [errors, setErrors] = useState({});
  const [userId, setUserId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [showToast, setShowToast] = useState(false);
  const [form, setForm] = useState({
    courseName: "",
    startDate: new Date().toISOString().substring(0, 10),
    paymentMethodId: 1,
  });

  useEffect(() => {
    const uid = localStorage.getItem("userId");
    if (!uid) redirect("/login");
    else setUserId(uid);
  }, [redirect]);

  useEffect(() => {
    const fetchPaymentMethods = async () => {
      try {
        const response = await fetch("/api/payment-methods");
        const { pm } = await response.json();
        setPaymentMethods(pm);
      } catch (error) {
        console.error(error);
      }
    };
    fetchPaymentMethods();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, userId: userId }),
      });
      console.log(response);
      if (response.ok) {
        setShowToast(true);
        setForm({
          courseName: "",
          startDate: new Date().toISOString().substring(0, 10),
          paymentMethodId: 1,
        });
        // redirect("/");
      } else {
        const { errors } = await response.json();
        setErrors(errors);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <Helmet>
        <title>Новая заявка | KorokNET</title>
      </Helmet>
      <form onSubmit={handleSubmit}>
        <Headline text={"Новая заявка"} />
        <fieldset>
          <label>Название курса</label>
          <input
            value={form.courseName}
            onChange={(e) => setForm({ ...form, courseName: e.target.value })}
            style={{ borderColor: errors && errors.courseName ? "red" : "" }}
          />
          {errors &&
            errors.courseName &&
            errors.courseName.map((err, i) => (
              <p key={i} className="form-error">
                {err}
              </p>
            ))}
        </fieldset>
        <fieldset>
          <label>Дата начала обучения</label>
          <input
            type="date"
            min={new Date().toISOString().substring(0, 10)}
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            style={{ borderColor: errors && errors.startDate ? "red" : "" }}
          />
          {errors &&
            errors.startDate &&
            errors.startDate.map((err, i) => (
              <p key={i} className="form-error">
                {err}
              </p>
            ))}
        </fieldset>
        {paymentMethods.length > 0 && (
          <fieldset>
            <label>Способ оплаты</label>
            {paymentMethods.map((method) => (
              <label key={method.id} style={{ display: "block" }}>
                <input
                  type="radio"
                  value={method.id}
                  checked={form.paymentMethodId === Number(method.id)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      paymentMethodId: Number(e.target.value),
                    })
                  }
                  style={{
                    borderColor: errors && errors.paymentMethodId ? "red" : "",
                  }}
                />
                <span style={{ marginLeft: "8px" }}>{method.name}</span>
              </label>
            ))}
            {errors &&
              errors.paymentMethodId &&
              errors.paymentMethodId.map((err, i) => (
                <p key={i} className="form-error">
                  {err}
                </p>
              ))}
          </fieldset>
        )}
        <div style={{ marginTop: "20px" }}>
          <CustomButton text={"Создать"} isLoading={isLoading} type="submit" />
        </div>
        <div className="form-footer">
          <a href="/" className="form-link">
            назад, к заявкам
          </a>
        </div>
      </form>
      <AnimatePresence>
        {showToast && (
          <Toast text={`Заявка успешно добавлена`} setVisible={setShowToast} />
        )}
      </AnimatePresence>
    </div>
  );
}
