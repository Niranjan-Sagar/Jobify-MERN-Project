import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["employer", "jobseeker"], required: true },
  resume: { type: String, default: "" }, // ADDED: Resume field for job seekers
  phone: { type: String, default: "" }, // ADDED: Phone number
  skills: [{ type: String }], // ADDED: Skills array
  experience: { type: String, default: "" }, // ADDED: Experience level
  education: { type: String, default: "" } // ADDED: Education background
}, { timestamps: true });

const User = mongoose.model("User", userSchema);
export default User;