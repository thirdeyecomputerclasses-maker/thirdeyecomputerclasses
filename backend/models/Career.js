const mongoose = require("mongoose");

const CareerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Career role title is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Career slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
      default: "Teaching & Faculty",
    },
    branchLocation: {
      type: String,
      required: [true, "Branch location is required"],
      trim: true,
      default: "Jaipur (Multiple Branches)",
    },
    employmentType: {
      type: String,
      trim: true,
      default: "Full Time",
    },
    salary: {
      type: String,
      required: [true, "Compensation package is required"],
      trim: true,
    },
    openings: {
      type: String,
      trim: true,
      default: "1 Vacancy",
    },
    postedDate: {
      type: String,
      trim: true,
      default: "Active Now",
    },
    experience: {
      type: String,
      trim: true,
      default: "1 – 3 Years",
    },
    description: {
      type: String,
      required: [true, "Role description is required"],
      trim: true,
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    requirements: {
      type: [String],
      default: [],
    },
    aliases: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Career", CareerSchema);
