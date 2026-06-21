import db from "../db.js";

export async function createApplication(req, res) {
  const { courseName, startDate, paymentMethodId, userId } = req.body;
  const [day, month, year] = req.body.startDate.split(".").map(Number);
  const formattedDate = new Date(Date.UTC(year, month - 1, day)).toISOString().split("T")[0];
  console.log("formattedDate в контроллере:", formattedDate);
  try {
    await db.execute(
      `INSERT INTO applications 
      (user_id, course_name, start_date, payment_method_id, status_id)
      VALUES (?, ?, ?, ?, ?)`,
      [userId, courseName, formattedDate, Number(paymentMethodId), 1],
    );
    return res.status(201).json();
  } catch (error) {
    console.error("Ошибка добавления данных:", error);
    res.status(500).json({ error: "Ошибка добавления данных" });
  }
}

export async function getMyApplications(req, res) {
  const userId = Number(req.query.user_id);
  if (!userId || isNaN(userId)) {
    return res.status(400).json({
      error: "Ошибка передачи параметра",
    });
  }
  try {
    const [result] = await db.execute(
      `SELECT a.*, s.name AS status_name, pm.name AS payment_method
      FROM applications a JOIN payment_methods pm ON pm.id = a.payment_method_id
      JOIN application_statuses s ON s.id = a.status_id 
      WHERE user_id = ? ORDER BY created_at DESC`,
      [userId],
    );
    let hasCompleted = false;
    result.forEach((el) => {
      if (el.status_name === "Обучение завершено") {
        hasCompleted = true;
      }
    });
    return res.status(200).json({ apps: result, has_completed: hasCompleted });
  } catch (error) {
    console.error("Ошибка получения данных:", error);
    res.status(500).json({ error: "Ошибка получения данных" });
  }
}

export async function getAllApplications(req, res) {
  try {
    const [result] = await db.execute(
      `SELECT a.*, s.name AS status_name, pm.name AS payment_method, u.login AS user_login
      FROM applications a JOIN payment_methods pm ON pm.id = a.payment_method_id
      JOIN application_statuses s ON s.id = a.status_id 
      JOIN users u ON u.id = a.user_id 
      ORDER BY created_at DESC`,
    );
    return res.status(200).json({ apps: result });
  } catch (error) {
    console.error("Ошибка получения данных:", error);
    res.status(500).json({ error: "Ошибка получения данных" });
  }
}

export async function updateStatus(req, res) {
  const appId = Number(req.params.appId);
  if (!appId || isNaN(appId)) {
    return res.status(400).json({
      error: "Ошибка передачи параметра",
    });
  }
  const { status_id } = req.body;
  try {
    const [result] = await db.execute(
      "UPDATE applications SET status_id = ? WHERE id = ?",
      [status_id, appId],
    );
    return res.status(200).json();
  } catch (error) {
    console.error("Ошибка изменения данных:", error);
    res.status(500).json({ error: "Ошибка изменения данных" });
  }
}

