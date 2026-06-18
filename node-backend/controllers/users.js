//controllers/users.js

import bcrypt from "bcrypt";
import db from "../db.js";

export async function register(req, res) {
  const { fio, email, login, password, phone } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 12);
    const [result] = await db.execute(
      `INSERT INTO users (full_name, email, login, password_hash, phone, role_id) 
      VALUES (?, ?, ?, ?, ?, ?)`,
      [fio, email, login, hashedPassword, phone, 2],
    );
    res.status(201).json({ id: result.insertId });
  } catch (error) {
    console.error("Ошибка добавления данных:", error);
    res.status(500).json({ error: "Ошибка добавления данных" });
  }
}

export async function login(req, res) {
  const { login, password } = req.body;
  if (!login || !password || login.trim() === "" || password.trim() === "") {
    return res.status(400).json({ error: "Введите все данные" });
  }
  try {
    const [userData] = await db.execute("SELECT * FROM users WHERE login = ?", [
      login,
    ]);
    if (userData.length === 0) {
      return res.status(401).json({ error: "Неверный логин или пароль" });
    }
    const user = userData[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: "Неверный логин или пароль" });
    }
    const [roleData] = await db.execute("SELECT name FROM roles WHERE id = ?", [
      user.role_id,
    ]);
    if (roleData.length === 0) {
      error: "Роль пользователя не идентифицирована";
    }
    return res.status(200).json({ id: user.id, role: roleData[0].name });
  } catch (error) {
    console.error("Ошибка проверки данных:", error);
    return res.status(500).json({ error: "Ошибка проверки данных" });
  }
}

export async function createReview(req, res) {
  const { text, user_id } = req.body;
  try {
    await db.execute(
      `INSERT INTO reviews (text, user_id) VALUES (?, ?)`, [text, user_id],
    );
    return res.status(201).json();
  } catch (error) {
    console.error("Ошибка добавления данных:", error);
    res.status(500).json({ error: "Ошибка добавления данных" });
  }
}
