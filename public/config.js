const mongoose = require("mongoose");
require("dotenv").config();

const connect = mongoose.connect(process.env.MONGO_URL);

connect
  .then(() => {
    console.log("✅Database Connected Successfully");
  })
  .catch(() => {
    console.log("❌ Database cannot be Connected");
  });

const LoginSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, "Email is required"],
    trim: true,
    unique: [true, "Email already exists"],
    minLength: [5, "Email must have at least 5 characters"],
    lowercase: true,
  },
  userName: {
    type: String,
    required: true,
    minLength: 3,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  activities: [
    {
      activity: { type: String, required: true },
      emission: { type: Number, required: true },
      category: { type: String, required: true },
      date: { type: Date, default: Date.now },
    },
  ],
});

const collection = new mongoose.model("users", LoginSchema);

module.exports = collection;
