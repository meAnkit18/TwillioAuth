import { useState } from "react";
import { api } from "./api.js";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); // +91...
  const [password, setPassword] = useState("");
  const [userId, setUserId] = useState(null);
  const [channel, setChannel] = useState("email");
  const [otp, setOtp] = useState("");

  async function handleSignup(e) {
    e.preventDefault();
    const res = await api("/auth/signup", { email, phone, password });
    setUserId(res.userId);
  }

  async function sendOtp() {
    await api("/auth/send-otp", { userId, channel, purpose: "signup" });
    alert("OTP sent");
  }

  async function verify() {
    const res = await api("/auth/verify-otp", { userId, otp });
    alert("Verified. Tokens issued.");
    localStorage.setItem("access", res.access);
    localStorage.setItem("refresh", res.refresh);
  }

  return (
    <div>
      <form onSubmit={handleSignup}>
        <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder="+phone" value={phone} onChange={e=>setPhone(e.target.value)} />
        <input type="password" placeholder="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button type="submit">Create</button>
      </form>

      {userId && (
        <>
          <select value={channel} onChange={e=>setChannel(e.target.value)}>
            <option value="email">Email</option>
            <option value="sms">SMS</option>
            <option value="whatsapp">WhatsApp</option>
          </select>
          <button onClick={sendOtp}>Send OTP</button>
          <input placeholder="Enter OTP" value={otp} onChange={e=>setOtp(e.target.value)} />
          <button onClick={verify}>Verify</button>
        </>
      )}
    </div>
  );
}
