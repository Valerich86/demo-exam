//controllers/other.js

import db from "../db.js";

export async function getPaymentMethods(req, res) {
  try {
    const [result] = await db.execute(
      "SELECT * FROM payment_methods ORDER BY id",
    );
    if (result.length === 0) {
      console.error("Методы оплаты не идентифицируются");
      return res
        .status(404)
        .json({ error: "Методы оплаты не идентифицируются" });
    }
    return res.status(200).json({pm: result});
  } catch (error) {
    console.error("Ошибка получения данных:", error);
    res.status(500).json({ error: "Ошибка получения данных" });
  }
}

export async function getStatuses(req, res) {
  try {
    const [result] = await db.execute(
      "SELECT * FROM application_statuses ORDER BY id",
    );
    if (result.length === 0) {
      console.error("Статусы не идентифицируются");
      return res
        .status(404)
        .json({ error: "Статусы не идентифицируются" });
    }
    return res.status(200).json({statuses: result});
  } catch (error) {
    console.error("Ошибка получения данных:", error);
    res.status(500).json({ error: "Ошибка получения данных" });
  }
}
