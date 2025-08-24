import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema({
  email: { type: String, index: true, unique: true, sparse: true },
  phone: { type: String, index: true, unique: true, sparse: true }, // E.164 format for SMS/WhatsApp
  passwordHash: { type: String, required: true },

  emailVerified: { type: Boolean, default: false },
  phoneVerified: { type: Boolean, default: false },

  // OTP slots (hashed)
  otpHash: String,
  otpChannel: { type: String, enum: ["email","sms","whatsapp"], default: null },
  otpPurpose: { type: String, enum: ["signup","login","2fa"], default: null },
  otpExpiresAt: Date,
  otpAttempts: { type: Number, default: 0 },

  // optional: lockouts
  otpLockedUntil: Date,

  twoFAEnabled: { type: Boolean, default: false },
}, { timestamps: true });

userSchema.methods.setPassword = async function(plain) {
  this.passwordHash = await bcrypt.hash(plain, 12);
};
userSchema.methods.validatePassword = function(plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

export default mongoose.model("User", userSchema);
