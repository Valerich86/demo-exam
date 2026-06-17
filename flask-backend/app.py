from flask import Flask, request, jsonify, send_from_directory
import os, re, hashlib
import pymysql
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

DB_CONFIG = {
    "host": "127.0.0.1",
    "user": "root",
    "password": "",
    "database": "test_db",
    "charset": "utf8mb4",
    "cursorclass": pymysql.cursors.DictCursor,
}

RE_LOGIN = re.compile(r"^[A-Za-z0-9]{6,}$")  # логин: латиница/цифры, от 6
RE_FULLNAME = re.compile(r"^[А-Яа-яЁё\s]+$")
RE_PHONE = re.compile(r"^8\(\d{3}\)\d{3}-\d{2}-\d{2}$")
RE_EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def pw(p):
    return hashlib.sha256(p.encode()).hexdigest()


def db():
    return pymysql.connect(**DB_CONFIG)


# ── API ───────────────────────────────────────────────────────────────────────
@app.post("/api/register")
def register():
    d = request.get_json(silent=True) or {}
    login = (d.get("login") or "").strip()
    password = d.get("password") or ""
    fio = (d.get("fio") or "").strip()
    phone = (d.get("phone") or "").strip()
    email = (d.get("email") or "").strip()
    errors = {}
    if not RE_LOGIN.match(login):
        errors["login"] = "Логин: латиница/цифры, от 6 символов."
    if len(password) < 8:
        errors["password"] = "Пароль: не менее 8 символов."
    if not RE_FULLNAME.match(fio):
        errors["fio"] = "ФИО: только кириллица и пробелы."
    if not RE_PHONE.match(phone):
        errors["phone"] = "Телефон: формат 8(XXX)XXX-XX-XX."
    if not RE_EMAIL.match(email):
        errors["email"] = "Email: неверный формат."
    if len(errors) > 0:
        return jsonify({"errors": errors}), 400
    try:
        conn = db()
        with conn:
            with conn.cursor() as cur:
                cur.execute("SELECT id FROM users WHERE login=%s", (login,))
                if cur.fetchone():
                    return jsonify({"errors": {"login": "Логин уже занят"}}), 409
                cur.execute("SELECT id FROM users WHERE email=%s", (email,))
                if cur.fetchone():
                    return jsonify({"errors": {"email": "E-mail уже занят"}}), 409
                cur.execute("SELECT id FROM roles WHERE name='user'")
                role = cur.fetchone()
                if not role:
                    return (
                        jsonify({"error": "Роль 'user' не найдена в базе данных."}),
                        500,
                    )
                cur.execute(
                    "INSERT INTO users (login,password_hash,full_name,phone,email,role_id)"
                    " VALUES (%s,%s,%s,%s,%s,%s)",
                    (login, pw(password), fio, phone, email, role["id"]),
                )
                user_id = cur.lastrowid
                conn.commit()
            return (
                jsonify({"message": "Пользователь создан.", "user_id": user_id}),
                201,
            )
    except pymysql.Error as e:
        app.logger.error(f"Ошибка БД при регистрации: {e}")
        return jsonify({"error": "Ошибка базы данных."}), 500
    except Exception as e:
        app.logger.error(f"Неожиданная ошибка при регистрации: {e}")
        return jsonify({"error": "Ошибка сервера."}), 500


@app.post("/api/login")
def login():
    d = request.get_json(silent=True) or {}
    login_val = (d.get("login") or "").strip()
    password = d.get("password") or ""
    if not login_val or not password:
        return jsonify({"error": "Введите логин и пароль."}), 400
    try:
        conn = db()
        with conn:
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT u.id, r.name AS role, u.password_hash"
                    " FROM users u JOIN roles r ON r.id=u.role_id WHERE u.login=%s",
                    (login_val,),
                )
                user = cur.fetchone()
        if not user or user["password_hash"] != pw(password):
            return jsonify({"error": "Неверный логин или пароль."}), 401
        return (
            jsonify(
                {
                    "message": "Вход выполнен.",
                    "id": user["id"],
                    "role": user["role"],
                }
            ),
            200,
        )
    except pymysql.Error as e:
        app.logger.error(f"Ошибка БД при логине: {e}")
        return jsonify({"error": "Ошибка базы данных."}), 500
    except Exception as e:
        app.logger.error(f"Неожиданная ошибка при входе: {e}")
        return jsonify({"error": "Ошибка сервера."}), 500


@app.get("/api/applications/my")
def my_apps():
    uid = request.args.get("user_id", "").strip()
    if not uid.isdigit():
        return jsonify({"error": "Требуется user_id."}), 400
    try:
        conn = db()
        with conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT a.id, a.course_name, a.user_id AS user_id,
                           a.start_date AS start_date, pm.name AS payment_method, 
                           st.name AS status_name, a.created_at AS created_at
                    FROM applications a
                    JOIN payment_methods pm ON pm.id = a.payment_method_id
                    JOIN application_statuses st ON st.id = a.status_id
                    WHERE a.user_id = %s ORDER BY a.id DESC
                """,
                    (int(uid),),
                )
                applications = cur.fetchall()

        # Проверяем, есть ли хотя бы одна заявка со статусом «Обучение завершено»
        has_completed = any(
            app["status_name"] == "Обучение завершено" for app in applications
        )

        return jsonify({"apps": applications, "has_completed": has_completed}), 200
    except pymysql.Error as e:
        app.logger.error(f"Ошибка БД при получении заявок пользователя: {e}")
        return jsonify({"error": "Ошибка базы данных."}), 500
    except Exception as e:
        app.logger.error(f"Неожиданная ошибка получения заявок пользователя: {e}")
        return jsonify({"error": "Ошибка сервера."}), 500


@app.post("/api/applications")
def create_app():
    d = request.get_json(silent=True) or {}
    uid = int(d.get("userId"))
    course = (d.get("courseName") or "").strip()
    start = (d.get("startDate") or "").strip()
    pm_id = int(d.get("paymentMethodId"))
    if not isinstance(uid, int) or uid <= 0:
        return jsonify({"error": "Требуется user_id."}), 400
    if not isinstance(pm_id, int) or pm_id <= 0:
        return jsonify({"error": "Требуется pm_id."}), 400
    if not course:
        return jsonify({"error": "Укажите курс."}), 400
    if not start:
        return jsonify({"error": "Укажите дату."}), 400
    try:
        conn = db()
        with conn:
            with conn.cursor() as cur:
                cur.execute("SELECT id FROM users WHERE id=%s", (uid,))
                if not cur.fetchone():
                    return jsonify({"error": "Пользователь не найден."}), 404
                cur.execute("SELECT id FROM application_statuses WHERE name='Новая'")
                st = cur.fetchone()
                cur.execute(
                    "INSERT INTO applications (user_id,course_name,start_date,payment_method_id,status_id)"
                    " VALUES (%s,%s,%s,%s,%s)",
                    (uid, course, start, pm_id, st["id"]),
                )
            conn.commit()
        return jsonify({"message": "Заявка создана."}), 201
    except pymysql.Error as e:
        app.logger.error(f"Ошибка БД при записи заявки: {e}")
        return jsonify({"error": "Ошибка базы данных."}), 500
    except Exception as e:
        app.logger.error(f"Неожиданная ошибка записи заявки: {e}")
        return jsonify({"error": "Ошибка сервера."}), 500


@app.post("/api/reviews")
def add_review():
    d = request.get_json(silent=True) or {}
    uid = int(d.get("user_id"))
    text = (d.get("text") or "").strip()
    if not isinstance(uid, int) or uid <= 0:
        return jsonify({"error": "Требуется user_id."}), 400
    if not text:
        return jsonify({"error": "Текст отзыва обязателен."}), 400
    try:
        conn = db()
        with conn:
            with conn.cursor() as cur:
                cur.execute("SELECT id FROM users WHERE id=%s", (uid,))
                if not cur.fetchone():
                    return jsonify({"error": "Пользователь не найден."}), 404
                cur.execute(
                    "INSERT INTO reviews (user_id,text) VALUES (%s,%s)", (uid, text)
                )
            conn.commit()
        return jsonify({"message": "Отзыв добавлен."}), 201
    except pymysql.Error as e:
        app.logger.error(f"Ошибка БД при записи отзыва: {e}")
        return jsonify({"error": "Ошибка базы данных."}), 500
    except Exception as e:
        app.logger.error(f"Неожиданная ошибка записи отзыва: {e}")
        return jsonify({"error": "Ошибка сервера."}), 500


@app.get("/api/admin/applications")
def admin_apps():
    try:
        conn = db()
        with conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT a.id, u.login AS user_login, a.course_name,
                           a.start_date AS start_date,
                           pm.name AS payment_method, st.id AS status_id
                    FROM applications a
                    JOIN users u ON u.id = a.user_id
                    JOIN payment_methods pm ON pm.id = a.payment_method_id
                    JOIN application_statuses st ON st.id = a.status_id
                    ORDER BY a.id DESC
                """)
                return jsonify({"apps": cur.fetchall()}), 200
    except pymysql.Error as e:
        app.logger.error(f"Ошибка БД при получении всех заявок: {e}")
        return jsonify({"error": "Ошибка базы данных."}), 500
    except Exception as e:
        app.logger.error(f"Неожиданная ошибка получения всех заявок: {e}")
        return jsonify({"error": "Ошибка сервера."}), 500


@app.get("/api/application-statuses")
def apps_statuses():
    try:
        conn = db()
        with conn:
            with conn.cursor() as cur:
                cur.execute("SELECT * FROM application_statuses ORDER BY id")
                return jsonify({"statuses": cur.fetchall()}), 200
    except Exception:
        return jsonify({"error": "Ошибка сервера."}), 500


@app.get("/api/payment-methods")
def payment_methods():
    try:
        conn = db()
        with conn:
            with conn.cursor() as cur:
                cur.execute("SELECT * FROM payment_methods ORDER BY id")
                return jsonify({"pm": cur.fetchall()}), 200
    except Exception:
        return jsonify({"error": "Ошибка сервера."}), 500


@app.patch("/api/admin/applications/<int:app_id>/status")
def admin_status(app_id):
    d = request.get_json(silent=True) or {}
    status_id = int(d.get("status_id"))
    if not isinstance(status_id, int) or status_id <= 0:
        return jsonify({"error": "Требуется user_id."}), 400
    try:
        conn = db()
        with conn:
            with conn.cursor() as cur:
                cur.execute(
                    "UPDATE applications SET status_id=%s WHERE id=%s",
                    (status_id, app_id),
                )
                if cur.rowcount == 0:
                    return jsonify({"error": "Заявка не найдена."}), 404
            conn.commit()
        return jsonify({"message": "Статус обновлён."}), 200
    except pymysql.Error as e:
        app.logger.error(f"Ошибка БД при изменении статуса заявки: {e}")
        return jsonify({"error": "Ошибка базы данных."}), 500
    except Exception as e:
        app.logger.error(f"Неожиданная ошибка изменения статуса заявки: {e}")
        return jsonify({"error": "Ошибка сервера."}), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
