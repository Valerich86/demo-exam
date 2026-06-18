//db.js

import mysql from "mysql2/promise"; 

const pool = mysql.createPool({
  host: "127.0.0.1",
  user: "root",
  password: "",
  database: "test_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

pool.getConnection()
  .then(connection => {
    console.log('Успешное подключение к базе данных MySQL');
    connection.release();
  })
  .catch(err => {
    console.error('Ошибка подключения к базе данных:', err);
  });

export default pool;