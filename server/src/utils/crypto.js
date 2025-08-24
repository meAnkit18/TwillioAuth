import crypto from "crypto";
import dayjs from "dayjs";
import bcrypt from "bcrypt";

export function generateOtp(digits = 6) {

  const max = 10 ** digits;
  const n = crypto.randomInt(0, max);
  return String(n).padStart(digits, "0");
}

export async function hashOtp(otp) {
  return bcrypt.hash(otp, 12);
}

export async function verifyOtp(otp, hash) {
  return bcrypt.compare(otp, hash);
}

export function expiry(minutes = 10) {
  return dayjs().add(minutes, "minute").toDate();
}
