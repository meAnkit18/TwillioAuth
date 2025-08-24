import mongoose from "mongoose";
const otpLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  channel: String,
  purpose: String,
  sentAt: Date,
  ip: String,
  success: Boolean
}, { timestamps: true });

export default mongoose.model("OtpLog", otpLogSchema);
