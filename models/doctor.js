const mongoose = require("mongoose");

const doctorSchema = mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      default: null,
    },
    email: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    joiningDate: {
      type: String,
      trim: true,
    },
    files: [
      {
        type: String, // store file path or URL
        trim: true,
      }
    ]
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("doctor", doctorSchema);