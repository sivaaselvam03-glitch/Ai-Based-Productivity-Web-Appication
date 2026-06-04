import mysql from "mysql2/promise";
import { Sequelize } from "sequelize";
import { assertServerEnv, env } from "./env.js";

export const sequelize = new Sequelize(
  env.db.name,
  env.db.user,
  env.db.password,
  {
    host: env.db.host,
    port: env.db.port,
    dialect: "mysql",
    logging: env.nodeEnv === "development" ? false : false,
    define: {
      underscored: true,
      timestamps: true
    }
  }
);

async function ensureDatabase() {
  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: false
  });

  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${env.db.name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await connection.end();
}

export async function connectDB() {
  assertServerEnv();
  await ensureDatabase();
  await sequelize.authenticate();

  if (env.db.sync) {
    await sequelize.sync();
  }

  console.log(`MySQL connected: ${env.db.host}:${env.db.port}/${env.db.name}`);
}
