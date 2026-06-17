import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { FaPlusSquare } from "react-icons/fa";
import Loading from "../components/Loading";
import CustomButton from "../components/CustomButton";
import Toast from "../components/Toast";
import Slider from "../components/Slider";
import { AnimatePresence } from "framer-motion";
import Headline from "../components/Headline";

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [reviewDisabled, setReviewDisabled] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [text, setText] = useState("");
  const [errors, setErrors] = useState({});
  const redirect = useNavigate();

  // Загрузка данных
  const fetchApplications = async (userId) => {
    try {
      const response = await fetch(`/api/applications/my?user_id=${userId}`);
      const { apps, has_completed } = await response.json();
      setApplications(apps || []);
      if (has_completed) setReviewDisabled(false);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    console.log(userId);
    const role = localStorage.getItem("role");
    if (!userId) redirect("/login");
    if (role === "admin") redirect("/admin");
    fetchApplications(userId);
  }, [redirect]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setSending(true);
    try {
      const response = await fetch(`/api/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text, user_id: applications[0].user_id }),
      });
      if (!response.ok) {
        const { errors } = await response.json();
        setErrors(errors);
        return;
      }
      setShowToast(true);
      setText("");
    } catch (error) {
      console.error(error);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Главная | KorokNET</title>
      </Helmet>
      <div className="container">
        <Headline text={"Мои заявки"} bottom="10px" />
        <div className="btn-container">
          <CustomButton
            text={<FaPlusSquare />}
            onClick={() => redirect("/createApp")}
            width="34px"
          />
        </div>
        <Slider />
        {loading && <Loading />}
        {applications.length === 0 && !loading && (
          <div
            style={{
              height: "50vh",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <p>У вас пока нет заявок</p>
          </div>
        )}
        {applications.length > 0 && (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>№</th>
                  <th>Курс</th>
                  <th>Дата начала</th>
                  <th>Статус</th>
                  <th>Способ оплаты</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app, index) => (
                  <tr key={app.id}>
                    <td style={{ textAlign: "center" }}>{++index}</td>
                    <td>{app.course_name}</td>
                    <td>{new Date(app.start_date).toLocaleDateString()}</td>
                    <td>{app.status_name}</td>
                    <td>{app.payment_method}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <form style={{ marginTop: "20px" }}>
          <fieldset style={{ position: "relative" }}>
            <label>Оставьте свой отзыв</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={6}
              disabled={reviewDisabled}
              style={{ borderColor: errors && errors.text ? "red" : "" }}
            />
            {reviewDisabled && (
              <div className="review-disabled-msg">
                Доступно после завершения курса
              </div>
            )}
          </fieldset>
          {errors &&
            Object.entries(errors).map(([field, fieldErrors]) =>
              fieldErrors
                ?.map((err, i) => (
                  <p key={`${field}-${i}`} className="form-error">
                    {err}
                  </p>
                ))
                .flat(),
            )}
          <CustomButton
            text={"Отправить"}
            isLoading={sending}
            disabled={reviewDisabled}
            type="submit"
            onClick={handleSubmit}
          />
        </form>
      </div>
      <AnimatePresence>
        {showToast && (
          <Toast text="Ваш отзыв успешно отправлен" setVisible={setShowToast} />
        )}
      </AnimatePresence>
    </>
  );
}

export default Applications;
