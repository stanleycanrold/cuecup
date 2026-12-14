"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/store";

export function SignInView() {
  const { user, signIn, signOut } = useStore();
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  if (user) {
    return (
      <div className="page pp" style={{ margin: "0 auto" }}>
        <Link className="back" href="/">
          ← Back
        </Link>
        <h1 style={{ marginTop: 0 }}>Hi, {user.name.split(" ")[0]}</h1>
        <p>
          Signed in as <b>{user.name}</b> ({user.phone}). Your details are filled in at checkout. They are
          saved on this device only.
        </p>
        <Button type="button" className="btn ghost" onClick={() => signOut()}>
          Sign out
        </Button>
      </div>
    );
  }

  return (
    <div className="page pp" style={{ margin: "0 auto" }}>
      <Link className="back" href="/">
        ← Back
      </Link>
      <h1 style={{ marginTop: 0 }}>Sign in</h1>
      <p>Save your name and phone for faster checkout. They stay on this device.</p>
      <Label htmlFor="sn">Your name</Label>
      <Input className="f" id="sn" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
      <Label htmlFor="sp">Phone</Label>
      <Input
        className="f"
        id="sp"
        inputMode="tel"
        placeholder="07xx xxx xxx"
        autoComplete="tel"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
      />
      <p id="serr" role="alert" style={{ color: "#c8331c", minHeight: "1.4em" }}>
        {error}
      </p>
      <Button
        type="button"
        className="btn"
        onClick={() => {
          if (!name.trim() || !phone.trim()) {
            setError("Please add your name and phone.");
            return;
          }
          signIn({ name: name.trim(), phone: phone.trim() });
          router.push("/");
        }}
      >
        Sign in
      </Button>
    </div>
  );
}
