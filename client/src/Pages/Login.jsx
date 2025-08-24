import { useState } from "react";
import { api } from "./api.js";

export default function Login() {
  const [emailOrPhone, setE] = useState("");
  const [password, setP] = useState("");
  const [userId, setUserId] = useState(null);
  const [otp, setOtp] = useState("");
  const [channel, setChannel] = useState("sms");

  async function handleLogin(e) {
    e.preventDefault();
    const res = await api("/auth/login", { emailOrPhone, password });
    if (res.requireOtp) {
      setUserId(res.userId);
    } else {
      localStorage.setItem("access", res.access);
      localStorage.setItem("refresh", res.refresh);
      alert("Logged in");
    }
  }
  async function sendOtp() {
    await api("/auth/send-otp", { userId, channel, purpose: "2fa" });
    alert("OTP sent");
  }
  async function verify() {
    const res = await api("/auth/verify-otp", { userId, otp });
    localStorage.setItem("access", res.access);
    localStorage.setItem("refresh", res.refresh);
    alert("2FA complete");
  }

  return (
    <div>
      <form onSubmit={handleLogin}>
        <input value={emailOrPhone} onChange={e=>setE(e.target.value)} placeholder="email or +phone"/>
        <input type="password" value={password} onChange={e=>setP(e.target.value)} placeholder="password"/>
        <button>Login</button>
      </form>

      {userId && (
        <>
          <select value={channel} onChange={e=>setChannel(e.target.value)}>
            <option value="sms">SMS</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="email">Email</option>
          </select>
          <button onClick={sendOtp}>Send OTP</button>
          <input value={otp} onChange={e=>setOtp(e.target.value)} placeholder="OTP"/>
          <button onClick={verify}>Verify</button>
        </>
      )}
    </div>
  );
}
