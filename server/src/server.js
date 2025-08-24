import "dotenv/config.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import { authLimiter, otpLimiter } from "./config/rateLimit.js";

const app = express();
app.use(cors({
  origin: "https://twillio-auth-f52u.vercel.app", 
  credentials: true
}));

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));

app.use("/auth", authLimiter);
app.use("/auth/send-otp", otpLimiter);
app.use("/auth", authRoutes);


app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ ok:false, error: "server error" });
});

const { PORT, MONGO_URI } = process.env;
connectDB(MONGO_URI).then(() => {
  app.listen(PORT, () => console.log(`API on :${PORT}`));
});
