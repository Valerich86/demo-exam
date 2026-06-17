import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import CustomButton from "../components/CustomButton";
import Headline from "../components/Headline";

function Login() {
  const redirect = useNavigate();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    login: "",
    password: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (response.ok) {
        const { id, role } = await response.json();
        localStorage.setItem("userId", id);
        localStorage.setItem("role", role);
        if (role === "user") redirect("/");
        else redirect("/admin");
      } else {
        const { error } = await response.json();
        setError(error);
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
        <title>Вход | KorokNET</title>
      </Helmet>
      <form onSubmit={handleSubmit}>
        <Headline text={"Вход"}/>
        <fieldset>
          <label>Логин</label>
          <input
            value={form.login}
            onChange={(e) => setForm({ ...form, login: e.target.value })}
          />
        </fieldset>
        <fieldset>
          <label>Пароль</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </fieldset>
        {error && <p className="form-error">{error}</p>}
        <div style={{ marginTop: "20px" }}>
          <CustomButton text={"Войти"} isLoading={isLoading} type="submit" />
        </div>
        <div className="form-footer">
          <span>Ещё не зарегистрированы?</span>
          <a href="/register" className="form-link">
            регистрация →
          </a>
        </div>
      </form>
    </div>
  );
}

export default Login;
