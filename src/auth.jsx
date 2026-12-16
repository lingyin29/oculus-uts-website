import { Atrium } from "./Atrium";
import React, { useState } from "react";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  UserRound,
  GraduationCap,
  ArrowRight,
  ArrowLeft,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { demo } from "./data";
export function Brand() {
  return (
    <div className="brand">
      <img src="./images/uts-logo.png" alt="UTS" />
      <div>
        Oculus UTS<small>University of Technology Sarawak</small>
      </div>
    </div>
  );
}
export function Field({ label, secret, icon: Icon, ...props }) {
  const [show, set] = useState(false);
  return (
    <div>
      <label htmlFor={props.name}>{label}</label>
      <div className="field">
        {Icon && <Icon />}
        <input
          id={props.name}
          required
          {...props}
          type={secret && !show ? "password" : props.type || "text"}
        />
        {secret && (
          <button
            type="button"
            aria-label={(show ? "Hide " : "Show ") + label}
            onClick={() => set(!show)}
          >
            {show ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>
    </div>
  );
}
export async function hash(p) {
  return Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(p)),
    ),
  ).join("-");
}
export const matches = async (u, p) =>
  u.hash ? u.hash === (await hash(p)) : p === "DemoOnly2027";
function valid(p) {
  return [p.length >= 8, /[a-z]/.test(p) && /[A-Z]/.test(p), /\d/.test(p)];
}
export function Passwords() {
  const [p, set] = useState("");
  const count = valid(p).filter(Boolean).length;
  return (
    <>
      <Field
        secret
        name="next"
        label="New password"
        autoComplete="new-password"
        icon={LockKeyhole}
        onChange={(e) => set(e.target.value)}
      />
      <small aria-live="polite">
        <progress value={count} max="3" />{" "}
        {["Use", "Weak · Use", "Fair · Use", "Strong ·"][count]} 8+ characters,
        upper and lower case, and a number.
      </small>
      <Field
        secret
        name="confirm"
        label="Confirm password"
        icon={LockKeyhole}
        autoComplete="new-password"
      />
    </>
  );
}
export async function newHash(f) {
  if (!valid(f.next).every(Boolean))
    throw Error("Meet all three password requirements.");
  if (f.next !== f.confirm) throw Error("Passwords do not match.");
  return hash(f.next);
}
export function Auth({ login, lookup, save }) {
  const [mode, set] = useState("login"),
    [error, err] = useState(""),
    [user, choose] = useState(null),
    [message, info] = useState("");
  const back = () => change("login");
  function change(m) {
    set(m);
    err("");
    info("");
  }
  const sign = mode === "login",
    signup = mode === "signup",
    reset = mode === "reset",
    sent = mode === "sent";
  async function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)),
      id = f.id?.trim().toUpperCase(),
      u = id && lookup(id);
    try {
      if (sign) {
        if (!u || !(await matches(u, f.password)))
          throw Error("Check your student ID and password.");
        login(u, f.remember);
      } else if (signup) {
        if (u || !id) throw Error("Choose a new student ID.");
        login({
          ...demo,
          id,
          name: f.full.trim(),
          email: f.email,
          hash: await newHash(f),
          phone: "",
          address: "",
          contact: "",
          emergency: "",
        });
      } else if (reset) {
        save({ ...user, hash: await newHash(f) });
        back();
        info("Password updated. Sign in with your new password.");
      } else if (sent) change("reset");
      else {
        if (!u || f.email.toLowerCase() !== u.email.toLowerCase())
          throw Error("Student ID and email do not match.");
        choose(u);
        change("sent");
      }
    } catch (ex) {
      err(ex.message);
    }
  }
  const [title, desc, action] = {
    login: ["Welcome back", "Sign in to your UTS student portal.", "Sign in"],
    signup: [
      "Create account",
      "Use fictional details for this local prototype.",
      "Create account",
    ],
    forgot: [
      "Forgot password?",
      "Enter your student ID and registered email to reset your password.",
      "Send verification email",
    ],
    sent: [
      "Check your email",
      "Demo verification for " +
        user?.email +
        ". No email was sent. Open the simulated link below.",
      "Open reset link",
    ],
    reset: [
      "Reset password",
      "Choose a new password for this demo only.",
      "Save password",
    ],
  }[mode];
  return (
    <div className="auth">
      <section className="art">
        <Atrium />
        <Brand />
        <h1>
          Your campus,
          <br />
          <span>in one place.</span>
        </h1>
      </section>
      <main className="entry">
        <div className="mobileBrand">
          <Brand />
        </div>
        <form key={mode} onSubmit={submit} className="stack">
          <div>
            <h1>{title}</h1>
            <p>{desc}</p>
          </div>
          {signup && <Field name="full" label="Full name" pattern=".*\S.*" />}
          {!reset && !sent && (
            <Field
              name="id"
              label="Student ID"
              icon={UserRound}
              placeholder="Enter your student ID"
              autoComplete="username"
              pattern="[a-zA-Z0-9]{3,20}"
              title="3–20 letters or numbers"
            />
          )}
          {sign && (
            <>
              <Field
                name="password"
                label="Password"
                icon={LockKeyhole}
                secret
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              <div className="between">
                <label>
                  <input type="checkbox" name="remember" />
                  Remember me
                </label>
                <button type="button" onClick={() => change("forgot")}>
                  Forgot password?
                </button>
              </div>
            </>
          )}
          {(signup || mode === "forgot") && (
            <Field label="Email" type="email" icon={Mail} name="email" />
          )}
          {mode === "forgot" && (
            <small>
              Demo · {demo.id} / {demo.email}
            </small>
          )}
          {(signup || reset) && <Passwords />}
          {(error || message) && <div role="alert">{error || message}</div>}
          <button className="primary">
            {action}
            <ArrowRight />
          </button>
          {sign ? (
            <>
              <div className="divider">or</div>
              <button
                className="secondary"
                type="button"
                onClick={() => login(lookup(demo.id))}
              >
                <GraduationCap />
                Login as Demo Student
              </button>
              <div className="center">
                New to Oculus?{" "}
                <button type="button" onClick={() => change("signup")}>
                  Create account
                </button>
              </div>
            </>
          ) : (
            <button type="button" onClick={back}>
              <ArrowLeft />
              Back to sign in
            </button>
          )}
        </form>
        <small className="foot">
          <ShieldCheck />
          Student portal demo · Use sample details only
        </small>
      </main>
    </div>
  );
}
