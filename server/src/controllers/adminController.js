import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { formatUser } from "../utils/formatUser.js";
import { Op } from "sequelize";

export const getUsers = asyncHandler(async (req, res) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  const skip = (page - 1) * limit;
  const filter = {};

  if (req.query.role) {
    filter.role = req.query.role;
  }

  if (req.query.search) {
    const searchValue = `%${req.query.search}%`;
    filter[Op.or] = [
      { fullName: { [Op.like]: searchValue } },
      { email: { [Op.like]: searchValue } },
      { phoneNumber: { [Op.like]: searchValue } }
    ];
  }

  const { rows: users, count: total } = await User.findAndCountAll({
    where: filter,
    order: [["createdAt", "DESC"]],
    offset: skip,
    limit
  });

  res.json({
    success: true,
    users: users.map(formatUser),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1
    }
  });
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error("User not found.");
  }

  res.json({
    success: true,
    user: formatUser(user)
  });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error("User not found.");
  }

  user.role = req.body.role;
  await user.save({ validate: false });

  res.json({
    success: true,
    message: "User role updated successfully.",
    user: formatUser(user)
  });
});

export const deleteUserById = asyncHandler(async (req, res) => {
  if (req.user.id === req.params.id) {
    res.status(400);
    throw new Error("Admins cannot delete their own account from this panel.");
  }

  const user = await User.findByPk(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error("User not found.");
  }

  await user.destroy();

  res.json({
    success: true,
    message: "User deleted successfully."
  });
});
