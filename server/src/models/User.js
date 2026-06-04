import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/db.js";

export class User extends Model {
  comparePassword(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
  }

  createEmailVerificationToken() {
    const rawToken = crypto.randomBytes(32).toString("hex");

    this.emailVerificationToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");
    this.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    return rawToken;
  }

  createPasswordResetToken() {
  const rawToken = crypto.randomBytes(32).toString("hex");

  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(rawToken)
    .digest("hex");
    this.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);

    return rawToken;
  }
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    fullName: {
      type: DataTypes.STRING(80),
      allowNull: false,
      validate: {
        len: [2, 80]
      }
    },
    email: {
      type: DataTypes.STRING(120),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      },
      set(value) {
        this.setDataValue("email", String(value).trim().toLowerCase());
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    phoneNumber: {
      type: DataTypes.STRING(20),
      allowNull: false,
      validate: {
        is: /^\+?[0-9]{10,15}$/
      }
    },
    profileImage: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: ""
    },
    role: {
      type: DataTypes.ENUM("user", "admin"),
      allowNull: false,
      defaultValue: "user"
    },
    isEmailVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    emailVerificationToken: DataTypes.STRING,
    emailVerificationExpires: DataTypes.DATE,
    passwordResetToken: DataTypes.STRING,
    passwordResetExpires: DataTypes.DATE
  },
  {
    sequelize,
    modelName: "User",
    tableName: "users",
    indexes: [
      { fields: ["email"], unique: true },
      { fields: ["role"] },
      { fields: ["full_name"] },
      { fields: ["phone_number"] }
    ],
    hooks: {
      beforeCreate: async (user) => {
        user.password = await bcrypt.hash(user.password, 12);
      },
      beforeUpdate: async (user) => {
        if (user.changed("password")) {
          user.password = await bcrypt.hash(user.password, 12);
        }
      }
    }
  }
);
