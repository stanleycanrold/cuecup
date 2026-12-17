"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";

export function SignInView() {
  const { user, signOut } = useStore();
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (user) return <div className="authpg"><section className="authcard">
    <h1>Hi, {user.name}</h1>
    <p className="sent">{user.phone}</p>
    <button className="btn" onClick={signOut}>Sign out</button>
  </section></div>;
  return <div className="authpg"><section className="authcard">
    <form onSubmit={async event => {
      event.preventDefault();
      setBusy(true);
      setError("");
      const values = Object.fromEntries(new FormData(event.currentTarget));
      try {
        const response = await fetch("/api/session", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...values, action: register ? "register" : "login" }),
        });
        if (!response.ok) setError((await response.json()).error);
        else window.location.replace(new URLSearchParams(window.location.search).get("next") === "shop" ? "/shop" : "/me");
      } catch {
        setError("Could not connect. Please try again.");
      } finally {
        setBusy(false);
      }
    }}>
      <h1>{register ? "Create your account" : "Sign in to CueCup"}</h1>
      {register && <><label htmlFor="name">Full name</label>
        <input className="f" name="name" id="name" required autoComplete="name" maxLength={80} /></>}
      <label htmlFor="mobile">Mobile number</label>
      <input className="f" id="mobile" name="phone" type="tel" required autoComplete="username" placeholder="0712 345 678" />
      <label htmlFor="password">Password</label>
      <input className="f" id="password" name="password" type="password" autoComplete={register ? "new-password" : "current-password"}
        placeholder="At least 10 characters" required minLength={10} maxLength={128} />
      {error && <p className="autherr" role="alert">{error}</p>}
      <button type="submit" disabled={busy} className="btn">{busy ? "Please wait..." : register ? "Create account" : "Sign in"}</button>
      <button type="button" className="textlink" disabled={busy} onClick={() => { setRegister(!register); setError(""); }}>
        {register ? "Already registered? Sign in" : "New to CueCup? Create an account"}
      </button>
    </form>
  </section></div>;
}
