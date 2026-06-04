import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function signJwt(user) {
  return jwt.sign(
    {
      id: user.id,
      role: user.role
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn
    }
  );
}

export function verifyJwt(token) {
  return jwt.verify(token, env.jwtSecret);
}
