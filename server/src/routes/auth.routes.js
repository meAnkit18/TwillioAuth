import { Router } from "express";
import User from "../models/User.js";
import OtpLog from "../models/OtpLog.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { isEmail, isPhoneE164 } from "../utils/validate.js";
import { generateOtp, hashOtp, verifyOtp, expiry } from "../utils/crypto.js";
import { sendSms, sendWhatsApp, sendEmail } from "../utils/senders.js";
import { signAccessToken, signRefreshToken, verifyRefresh } from "../utils/jwt.js";
import dayjs from "dayjs";

const router = Router();

// ----- SIGNUP -----
router.post("/signup", asyncHandler(async (req,res) => {
  const { email, phone, password } = req.body;

  if (!password || (!email && !phone)) return res.status(400).json({ ok:false, error:"email or phone required + password" });
  if (email && !isEmail(email)) return res.status(400).json({ ok:false, error:"invalid email" });
  if (phone && !isPhoneE164(phone)) return res.status(400).json({ ok:false, error:"invalid phone" });

  const exists = await User.findOne({ $or: [{ email }, { phone }] });
  if (exists) return res.status(409).json({ ok:false, error:"account exists" });

  const user = new User({ email, phone });
  await user.setPassword(password);
  await user.save();

  return res.json({ ok:true, userId: user._id, message:"Account created. Verify with OTP." });
}));


router.post("/login", asyncHandler(async (req,res) => {
  const { emailOrPhone, password } = req.body;
  if (!emailOrPhone || !password) return res.status(400).json({ ok:false, error:"missing fields" });

  const query = isEmail(emailOrPhone)
    ? { email: emailOrPhone }
    : isPhoneE164(emailOrPhone) ? { phone: emailOrPhone } : null;
  if (!query) return res.status(400).json({ ok:false, error:"use email or E.164 phone" });

  const user = await User.findOne(query);
  if (!user) return res.status(404).json({ ok:false, error:"not found" });

  const ok = await user.validatePassword(password);
  if (!ok) return res.status(401).json({ ok:false, error:"wrong credentials" });

  
  if (user.twoFAEnabled) {
    return res.json({ ok:true, requireOtp:true, userId:user._id, message:"2FA required. Call /send-otp" });
  }

  
  const access = signAccessToken({ sub: user._id.toString() });
  const refresh = signRefreshToken({ sub: user._id.toString() });
  return res.json({ ok:true, access, refresh });
}));


router.post("/send-otp", asyncHandler(async (req,res) => {
  const { userId, channel, purpose } = req.body;
  if (!userId || !["email","sms","whatsapp"].includes(channel) || !["signup","login","2fa"].includes(purpose))
    return res.status(400).json({ ok:false, error:"invalid payload" });

  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ ok:false, error:"user not found" });

  
  if (user.otpLockedUntil && dayjs().isBefore(user.otpLockedUntil)) {
    return res.status(429).json({ ok:false, error:"OTP locked, try later" });
  }


  if (user.otpExpiresAt && dayjs(user.otpExpiresAt).subtract(8, "minute").isAfter(dayjs())) {

  }

  const otp = generateOtp(6);
  const otpHash = await hashOtp(otp);
  user.otpHash = otpHash;
  user.otpPurpose = purpose;
  user.otpChannel = channel;
  user.otpExpiresAt = expiry(10);
  user.otpAttempts = 0;
  await user.save();

  const msg = `Your ${purpose.toUpperCase()} code is ${otp}. It expires in 10 minutes. Do not share this code.`;

  let deliveryId;
  if (channel === "email") {
    deliveryId = await sendEmail(user.email, "Your verification code", `<p>${msg}</p>`);
  } else if (channel === "sms") {
    if (!user.phone) return res.status(400).json({ ok:false, error:"no phone on file" });
    deliveryId = await sendSms(user.phone, msg);
  } else {
    if (!user.phone) return res.status(400).json({ ok:false, error:"no phone on file" });
    deliveryId = await sendWhatsApp(user.phone, msg);
  }
  await OtpLog.create({ userId: user._id, channel, purpose, sentAt: new Date(), ip: req.ip, success: true });

  return res.json({ ok:true, message:"OTP sent", deliveryId });
}));


router.post("/verify-otp", asyncHandler(async (req,res) => {
  const { userId, otp } = req.body;
  const user = await User.findById(userId);
  if (!user || !user.otpHash) return res.status(400).json({ ok:false, error:"no pending otp" });


  if (user.otpLockedUntil && dayjs().isBefore(user.otpLockedUntil)) {
    return res.status(429).json({ ok:false, error:"OTP locked" });
  }

  if (dayjs().isAfter(user.otpExpiresAt)) {
    return res.status(400).json({ ok:false, error:"otp expired" });
  }


  if (user.otpAttempts >= 5) {
    user.otpLockedUntil = dayjs().add(30, "minute").toDate();
    await user.save();
    return res.status(429).json({ ok:false, error:"too many attempts; locked 30m" });
  }

  const match = await verifyOtp(otp, user.otpHash);
  if (!match) {
    user.otpAttempts += 1;
    await user.save();
    return res.status(401).json({ ok:false, error:"wrong code" });
  }


  const { otpPurpose, otpChannel } = user;


  if (otpPurpose === "signup") {
    if (otpChannel === "email") user.emailVerified = true;
    if (otpChannel === "sms" || otpChannel === "whatsapp") user.phoneVerified = true;
  }


  user.otpHash = null;
  user.otpPurpose = null;
  user.otpChannel = null;
  user.otpExpiresAt = null;
  user.otpAttempts = 0;
  user.otpLockedUntil = null;
  await user.save();


  const access = signAccessToken({ sub: user._id.toString() });
  const refresh = signRefreshToken({ sub: user._id.toString() });

  return res.json({ ok:true, access, refresh });
}));


router.post("/refresh", asyncHandler(async (req,res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ ok:false, error:"missing refresh" });
  const payload = verifyRefresh(token);
  const access = signAccessToken({ sub: payload.sub });
  return res.json({ ok:true, access });
}));

export default router;
