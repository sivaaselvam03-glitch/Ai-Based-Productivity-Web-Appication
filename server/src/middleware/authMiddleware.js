import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { verifyJwt } from "../utils/jwt.js";

export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;

  if (!token) {
    res.status(401);
    throw new Error("Authentication token is required.");
  }

  const decoded = verifyJwt(token);
  const user = await User.findByPk(decoded.id);

  if (!user) {
    res.status(401);
    throw new Error("The user for this token no longer exists.");
  }

  req.user = user;
  next();
});

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      next(new Error("You do not have permission to perform this action."));
      return;
    }

    next();
  };
}
