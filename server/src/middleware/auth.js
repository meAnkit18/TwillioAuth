import { verifyAccess } from "../utils/jwt.js";

export function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ ok:false, error: "No token" });
    const payload = verifyAccess(token);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ ok:false, error: "Invalid token" });
  }
}
