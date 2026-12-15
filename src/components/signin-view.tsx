"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

type Step = "phone" | "code" | "name";

function nationalDigits(raw: string) {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("254")) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);
  return digits.slice(0, 9);
}

function grouped(digits: string) {
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 9)].filter(Boolean).join(" ");
}

function localLine(digits: string) {
  return `0${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)}`;
}

export function SignInView() {
  const { user, signIn, signOut } = useStore();
  const router = useRouter();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);
  const boxes = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (step === "code") boxes.current[0]?.focus();
  }, [step]);

  if (user) {
    return (
      <div className="authpg">
        <section className="authcard">
          <h1>Hi, {user.name.split(" ")[0]}</h1>
          <p className="sent">
            Signed in as {user.name}
            <br />
            {user.phone}
          </p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              signOut();
              setStep("phone");
              setError("");
            }}
          >
            Sign out
          </button>
        </section>
      </div>
    );
  }

  function sendCode(raw?: string) {
    const next = nationalDigits(raw ?? phone);
    if (next.length !== 9) {
      setError("Enter the 9 digits after +254, for example 712 345 678.");
      return;
    }
    setPhone(next);
    setError("");
    setResent(false);
    setDigits(["", "", "", "", "", ""]);
    setStep("code");
  }

  function verify() {
    if (digits.join("").length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }
    setError("");
    setStep("name");
  }

  function finish() {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Enter your name.");
      return;
    }
    signIn({ name: trimmed, phone: localLine(phone) });
    router.replace(window.matchMedia("(max-width: 767px)").matches ? "/me" : "/");
  }

  function writeDigits(index: number, raw: string) {
    const incoming = raw.replace(/\D/g, "");
    if (!incoming) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }
    const next = [...digits];
    incoming.split("").forEach((char, offset) => {
      if (index + offset < 6) next[index + offset] = char;
    });
    setDigits(next);
    setError("");
    const focusAt = Math.min(index + incoming.length, 5);
    boxes.current[focusAt]?.focus();
  }

  return (
    <div className="authpg">
      <section className="authcard">
        {step === "phone" ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const field = event.currentTarget.elements.namedItem("mobile");
              const typed = field instanceof HTMLInputElement ? field.value : phone;
              sendCode(typed);
            }}
          >
            <h1>Sign in or create an account</h1>
            <label htmlFor="mobile">Mobile number</label>
            <div className="dialrow">
              <span className="dial">+254</span>
              <input
                className="f"
                id="mobile"
                name="mobile"
                inputMode="tel"
                autoComplete="tel"
                placeholder="712 345 678"
                value={grouped(phone)}
                onChange={(event) => {
                  setPhone(nationalDigits(event.target.value));
                  setError("");
                }}
              />
            </div>
            {error ? (
              <p className="autherr" role="alert">
                {error}
              </p>
            ) : null}
            <button type="submit" className="btn">
              Send code
            </button>
            <p className="fine">By continuing you agree to CueCup&apos;s terms and privacy notice.</p>
          </form>
        ) : null}

        {step === "code" ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              verify();
            }}
          >
            <h1>Enter the code</h1>
            <p className="sent">{resent ? "Sent again by SMS to" : "Sent by SMS to"} {localLine(phone)}</p>
            <div className="otp">
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(node) => {
                    boxes.current[index] = node;
                  }}
                  inputMode="numeric"
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  aria-label={`Digit ${index + 1}`}
                  value={digit}
                  onChange={(event) => writeDigits(index, event.target.value)}
                  onPaste={(event) => {
                    event.preventDefault();
                    writeDigits(index, event.clipboardData.getData("text"));
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Backspace" && !digits[index] && index > 0) {
                      event.preventDefault();
                      const next = [...digits];
                      next[index - 1] = "";
                      setDigits(next);
                      boxes.current[index - 1]?.focus();
                    }
                  }}
                />
              ))}
            </div>
            {error ? (
              <p className="autherr" role="alert">
                {error}
              </p>
            ) : null}
            <button type="submit" className="btn">
              Verify
            </button>
            <div className="authlinks">
              <button
                type="button"
                onClick={() => {
                  setDigits(["", "", "", "", "", ""]);
                  setError("");
                  setResent(true);
                  boxes.current[0]?.focus();
                }}
              >
                Resend code
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep("phone");
                  setDigits(["", "", "", "", "", ""]);
                  setError("");
                  setResent(false);
                }}
              >
                Use a different number
              </button>
            </div>
          </form>
        ) : null}

        {step === "name" ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              finish();
            }}
          >
            <h1>What&apos;s your name?</h1>
            <label htmlFor="your-name">Your name</label>
            <input
              className="f"
              id="your-name"
              autoComplete="name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
            />
            {error ? (
              <p className="autherr" role="alert">
                {error}
              </p>
            ) : null}
            <button type="submit" className="btn">
              Continue
            </button>
          </form>
        ) : null}
      </section>
    </div>
  );
}
