import validator from "validator";

export function isEmail(v) {
  return typeof v === "string" && validator.isEmail(v);
}
export function isPhoneE164(v) {

  return typeof v === "string" && /^\+\d{8,15}$/.test(v);
}
