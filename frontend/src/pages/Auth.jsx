import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errorText } from "../api";

export default function Auth({ register, setUser }) {
  const [f, setF] = useState({ username: "", email: "", password: "", role: "student" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const go = useNavigate();
  const bind = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }), required: true });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (register) await api.post("/auth/register/", f);
      const { data } = await api.post("/auth/login/", f);
      localStorage.setItem("access", data.access);
      localStorage.setItem("refresh", data.refresh);
      const me = (await api.get("/auth/me/")).data;
      localStorage.setItem("user", JSON.stringify(me));
      setUser(me);
      go("/");
    } catch (err) { setError(errorText(err)); }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="narrow">
      <h1>{register ? "Create account" : "Log in"}</h1>
      <input placeholder="Username" {...bind("username")} />
      {register && <input type="email" placeholder="Email" {...bind("email")} />}
      <input type="password" placeholder="Password" minLength={register ? 8 : 1} {...bind("password")} />
      {register && <select {...bind("role")}><option value="student">Student</option><option value="instructor">Instructor</option></select>}
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{busy ? "Please wait…" : register ? "Register" : "Log in"}</button>
    </form>
  );
}
