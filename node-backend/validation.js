//validation.js

import { body, validationResult } from "express-validator";
import db from "./db.js"

export const registerRules = () => [
  body("fio")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("ФИО обязательно")
    .matches(/^[А-Яа-яЁё\s]+$/)
    .withMessage("ФИО должно содержать только русские буквы и пробелы"),
  body("email")
    .notEmpty()
    .withMessage("Email обязателен")
    .isEmail()
    .withMessage("Некорректный формат email")
    .custom(async (value) => {
      try {
        const [result] = await db.execute(
          "SELECT id FROM users WHERE email = ?",
          [value],
        );
        if (result.length > 0) return Promise.reject("E-mail уже используется");
        return true;
      } catch (dbError) {
        return Promise.reject("Ошибка проверки email");
      }
    }),
  body("login")
    .isString()
    .trim()
    .isLength({ min: 6 })
    .withMessage("Логин должен содержать минимум 6 символов")
    .matches(/^[a-zA-Z0-9]+$/)
    .withMessage("Логин должен содержать только латинские буквы и цифры")
    .custom(async (value) => {
      try {
        const [result] = await db.execute(
          "SELECT id FROM users WHERE login = ?",
          [value],
        );
        if (result.length > 0) return Promise.reject("Логин уже занят");
        return true;
      } catch (dbError) {
        return Promise.reject("Ошибка проверки логина");
      }
    }),
  body("password")
    .isString()
    .trim()
    .isLength({ min: 8 })
    .withMessage("Пароль должен содержать минимум 8 символов"),
  body("phone")
    .optional() // Телефон теперь необязателен
    .isString()
    .trim()
    .matches(/^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/)
    .withMessage("Телефон должен быть в формате 8(XXX)XXX-XX-XX"),
];

export const applicationRules = () => [
  body("courseName").isString().trim().notEmpty().withMessage("Выберите курс"),
  body("startDate").isDate().withMessage("Неверный формат даты"),
  body("paymentMethodId").isInt().notEmpty(),
  body("userId").isInt().notEmpty().withMessage("Ошибка передачи ID пользователя"),
]

export const reviewRules = () => [
  body("text").isString().trim().notEmpty().withMessage("Введите текст"),
  body("user_id").isInt().notEmpty().withMessage("Ошибка передачи ID пользователя"),
]

export const validate = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const validationErrors = {};
    result.array().forEach((error) => {
      const field = error.path;
      if (!validationErrors[field]) {
        validationErrors[field] = [];
      }
      validationErrors[field].push(error.msg);
    });
    return res.status(400).json({
      success: false,
      errors: validationErrors,
    });
  }
  next();
};
