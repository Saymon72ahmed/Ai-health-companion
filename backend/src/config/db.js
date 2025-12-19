import mysql from "mysql2/promise";
import { env } from "./env.js";

export const pool = env.DB_URL
  ? await mysql.createPool({ uri: env.DB_URL, connectionLimit: 10 })
  : await mysql.createPool({
      host: env.DB_HOST,
      port: env.DB_PORT,
      user: env.DB_USER,
      password: env.DB_PASSWORD, // empty string OK
      database: env.DB_NAME,
      connectionLimit: 10
    });
