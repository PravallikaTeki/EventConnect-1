const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String, // for email/password login
    },

    role: {
      type: String,
      enum: ["student", "organizer", "admin"],
      default: "student",
    },

    organizerStatus: {
      type: String,
      enum: ["none", "pending", "approved", "rejected"],
      default: "none",
    },

    authProvider: {
      type: String,
      enum: ["email", "google", "phone"],
      default: "email",
    },

    bio: {
  type: String,
},

  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);