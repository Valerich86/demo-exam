import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import CustomButton from "../components/CustomButton";
import Headline from "../components/Headline";

function Register() {
  const redirect = useNavigate();
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    fio: "",
    email: "",
    login: "",
    password: "",
    phone: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (response.ok) {
        const { id } = await response.json();
        localStorage.setItem("userId", id);
        localStorage.setItem("role", "user");
        redirect("/");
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
        <title>Регистрация | KorokNET</title>
      </Helmet>
      <form onSubmit={handleSubmit}>
        <Headline text={"Регистрация"} />
        <fieldset>
          <label>ФИО</label>
          <input
            value={form.fio}
            pattern="^[А-Яа-яЁё\s]+$"
            onChange={(e) => setForm({ ...form, fio: e.target.value })}
            style={{ borderColor: errors && errors.fio ? "red" : "" }}
          />
          {errors &&
            errors.fio &&
            errors.fio.map((err, i) => (
              <p key={i} className="form-error">
                {err}
              </p>
            ))}
        </fieldset>
        <fieldset>
          <label>E-mail</label>
          <input
            type="email"
            placeholder="example@mail.ru"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            style={{ borderColor: errors && errors.email ? "red" : "" }}
          />
          {errors && errors.email && (
            <p className="form-error">{errors.email}</p>
          )}
        </fieldset>
        <fieldset>
          <label>Логин</label>
          <input
            placeholder="лат. буквы / цифры, мин. 6 символов"
            value={form.login}
            pattern="^[a-zA-Z0-9]+$"
            min={6}
            onChange={(e) => setForm({ ...form, login: e.target.value })}
            style={{ borderColor: errors && errors.login ? "red" : "" }}
          />
          {errors &&
            errors.login &&
            errors.login.map((err, i) => (
              <p key={i} className="form-error">
                {err}
              </p>
            ))}
        </fieldset>
        <fieldset>
          <label>Пароль</label>
          <input
            type="password"
            placeholder="мин. 8 символов"
            min={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            style={{ borderColor: errors && errors.password ? "red" : "" }}
          />
          {errors &&
            errors.password &&
            errors.password.map((err, i) => (
              <p key={i} className="form-error">
                {err}
              </p>
            ))}
        </fieldset>
        <fieldset>
          <label>Телефон</label>
          <input
            type="tel"
            placeholder="8(XXX)XXX-XX-XX"
            pattern="^8\(\d{3}\)\d{3}-\d{2}-\d{2}$"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            style={{ borderColor: errors && errors.phone ? "red" : "" }}
          />
          {errors &&
            errors.phone &&
            errors.phone.map((err, i) => (
              <p key={i} className="form-error">
                {err}
              </p>
            ))}
        </fieldset>
        <div style={{ marginTop: "20px" }}>
          <CustomButton
            text={"Зарегистрироваться"}
            isLoading={isLoading}
            type="submit"
          />
        </div>
        <div className="form-footer">
          <span>Уже зарегистрированы?</span>
          <a href="/login" className="form-link">
            вход →
          </a>
        </div>
      </form>
    </div>
  );
}

export default Register;
