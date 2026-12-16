import { Map } from "lucide-react";
import { Atrium } from "./Atrium";
import { Matric, Pulse, BookWidget, CheckIn } from "./student";
import { Campus } from "./campus";
import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  Megaphone,
  UserRound,
  LogOut,
  Bell,
  ArrowRight,
  ChevronRight,
  GraduationCap,
  ChartNoAxesCombined,
  BookMarked,
  ClipboardPlus,
  Printer,
  Download,
  X,
  Pin,
  LockKeyhole,
  Camera,
  CheckCheck,
} from "lucide-react";
import { Brand, Auth, Passwords, Field, matches, newHash } from "./auth";
import { Classes, Timetable, Courses, Slip, Detail } from "./academics";
import { demo, notices, courses, credits, now, dateLabel } from "./data";
import "@fontsource-variable/plus-jakarta-sans";
import "./style.css";
import "./extras.css";
const nav = {
  Home: LayoutDashboard,
  Timetable: CalendarDays,
  Courses: BookOpen,
  Announcements: Megaphone,
  "Campus Map": Map,
  Profile: UserRound,
};
const pages = [...Object.keys(nav), "Registration", "Change password", "Slip"];
const route = () =>
  pages.find((p) => encodeURIComponent(p) === location.hash.slice(1)) || "Home";
function lookup(id) {
  if (!id) return null;
  return (
    JSON.parse(localStorage.getItem("oculus-recruiter:v1:" + id)) ||
    (id === demo.id ? demo : null)
  );
}
function save(u) {
  localStorage.setItem("oculus-recruiter:v1:" + u.id, JSON.stringify(u));
}
function Dialog({ children, close }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="stack">
        <button className="close" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
function Avatar({ u }) {
  return u.photo ? (
    <img className="avatar" src={u.photo} alt="Profile" />
  ) : (
    <span className="avatar">
      {u.name
        .split(" ")
        .slice(0, 2)
        .map((s) => s[0])
        .join("")
        .toUpperCase()}
    </span>
  );
}
function Account({ user, save, go, logout, password }) {
  const [photo, set] = useState(user.photo),
    [msg, say] = useState("");
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget,
      f = Object.fromEntries(new FormData(form));
    try {
      if (password) {
        if (!(await matches(user, f.current)))
          throw Error("Incorrect current password.");
        if (f.current === f.next) throw Error("Choose a different password.");
        save({ hash: await newHash(f) });
        form.reset();
        say("Password changed.");
      } else {
        save({ ...f, photo });
        say("Profile saved.");
      }
    } catch (ex) {
      say(ex.message);
    }
  }
  function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (
      file.size > 1200000 ||
      !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    )
      return say("Choose a JPG, PNG or WebP under 1.2 MB.");
    const r = new FileReader();
    r.onload = () => {
      set(r.result);
      say("Preview ready. Save to apply.");
    };
    r.readAsDataURL(file);
  }
  return (
    <form onSubmit={submit} className="card stack account">
      {password ? (
        <>
          <Field secret name="current" label="Current password" />
          {user.id === demo.id && !user.hash && (
            <small>Demo password · DemoOnly2027</small>
          )}
          <Passwords key={msg === "Password changed." ? "saved" : "edit"} />
        </>
      ) : (
        <>
          <div className="flex">
            <Avatar u={{ ...user, photo }} />
            <div>
              <h2>{user.name}</h2>
              <small>
                {user.id} · {user.email}
                <br />
                {user.campus}
              </small>
            </div>
          </div>
          <label className="chip upload">
            <Camera />
            Update photo
            <input
              aria-label="Update photo"
              type="file"
              accept="image/jpeg,image/webp,image/png"
              onChange={upload}
            />
          </label>
          <h2>Update profile</h2>
          {Object.entries({
            phone: "Phone number",
            address: "Mailing address",
            contact: "Emergency contact",
            emergency: "Emergency phone",
          }).map(([name, label]) => (
            <Field
              key={name}
              {...{ name, label }}
              defaultValue={user[name]}
              {...(name === "phone" || name === "emergency"
                ? {
                    type: "tel",
                    pattern: "[+0-9 \\-]{7,20}",
                    title: "Enter a phone number with 7 to 20 characters",
                  }
                : {})}
            />
          ))}
        </>
      )}
      {msg && <div role="status">{msg}</div>}
      <button className="primary">Save changes</button>
      <div className="between">
        <button
          type="button"
          onClick={() => go(password ? "Profile" : "Change password")}
        >
          <LockKeyhole />
          {password ? "Back to profile" : "Change password"}
        </button>
        <button type="button" onClick={logout}>
          <LogOut />
          Sign out
        </button>
      </div>
    </form>
  );
}
function News({ user, save, modal, pinned = false, initial = false }) {
  const [query, search] = useState(""),
    [cat, filter] = useState("All"),
    [only, unread] = useState(initial);
  function read(n) {
    save({ read: [...new Set([...user.read, n.id])] });
    modal(
      <>
        <em>{n.category}</em>
        <h2>{n.title}</h2>
        <small>
          {n.author} · {n.date}
        </small>
        <article>{n.body}</article>
        <a
          className="secondary"
          download={"UTS-notice-" + n.id + ".txt"}
          href={
            "data:text/plain;charset=utf-8," +
            encodeURIComponent(
              [
                n.title,
                n.author,
                n.date,
                n.body,
                "Oculus UTS • Demo notice",
              ].join("\n\n"),
            )
          }
        >
          <Download />
          Download notice (.txt)
        </a>
        <button
          onClick={() => {
            save({ read: user.read.filter((i) => i !== n.id) });
            modal(null);
          }}
        >
          Mark as unread
        </button>
      </>,
    );
  }
  const results = pinned
    ? notices.slice(0, 2)
    : notices.filter(
        (n) =>
          (cat === "All" || n.category === cat) &&
          (!only || !user.read.includes(n.id)) &&
          (n.title + n.body).toLowerCase().includes(query.toLowerCase()),
      );
  return (
    <>
      {!pinned && (
        <>
          <div className="filters">
            <input
              aria-label="Search announcements"
              type="search"
              placeholder="Search announcements"
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Category"
              onChange={(e) => filter(e.target.value)}
            >
              {["All", "Academic", "Financial aid", "Campus"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="between">
            <label>
              <input
                type="checkbox"
                checked={only}
                onChange={() => unread(!only)}
              />
              Unread only
            </label>
            <button onClick={() => save({ read: notices.map((n) => n.id) })}>
              <CheckCheck />
              Mark all read
            </button>
          </div>
        </>
      )}
      {results.map((n) => (
        <button className="row" key={n.id} onClick={() => read(n)}>
          <div className="grow">
            <small>
              {!user.read.includes(n.id) && <i aria-label="Unread" />}
              {n.category} · {n.date}
            </small>
            {n.title}
          </div>
          <ChevronRight />
        </button>
      ))}
      {!results.length && (
        <p>No matching notices. Try another category or clear your filters.</p>
      )}
    </>
  );
}
function Home(props) {
  const { user, list, go, today, open } = props;
  return (
    <>
      <Pulse list={list} />
      <div className="hero">
        <Atrium />
        <small>{user.year}</small>
        <h1>Hello, {user.name}!</h1>
        {user.programme}
      </div>
      <div className="stats">
        {[
          [ChartNoAxesCombined, "CGPA", "3.72", " / 4.00"],
          [GraduationCap, "Earned credits", 60, " / 120"],
          [
            BookMarked,
            "Enrolled courses",
            list.length,
            " · " + credits(list) + " credits",
          ],
        ].map(([Icon, label, n, unit]) => (
          <div className="card" key={label}>
            <span className="tile">
              <Icon />
            </span>
            <div>
              <small>{label}</small>
              <strong>{n}</strong>
              <small>{unit}</small>
            </div>
          </div>
        ))}
      </div>
      <div className="columns">
        <div className="stack">
          <section className="card">
            <div className="between">
              <h2>Today’s classes</h2>
              <button onClick={() => go("Timetable")}>
                Timetable <ArrowRight />
              </button>
            </div>
            <p>{dateLabel(today, "long")} · MYT</p>
            <Classes {...{ today, list, open }} day={today} />
          </section>
          <section className="card">
            <h2>Quick actions</h2>
            <div className="quick">
              {[
                [ClipboardPlus, "Register", "Registration"],
                [Printer, "Print slip", "Slip"],
                [UserRound, "Edit profile", "Profile"],
              ].map(([Icon, title, page]) => (
                <button key={page} onClick={() => go(page)}>
                  <Icon />
                  {title}
                </button>
              ))}
            </div>
          </section>
          <BookWidget {...props} />
        </div>
        <div className="stack">
          <Matric {...props} />
          <section className="card">
            <h2 className="flex">
              <Pin />
              Pinned notices
            </h2>
            <News {...props} pinned />
            <button onClick={() => go("Announcements")}>
              All announcements <ArrowRight />
            </button>
          </section>
        </div>
      </div>
    </>
  );
}
if (!localStorage.getItem("oculus-recruiter:v1:" + demo.id)) save(demo);

function App() {
  const [target, focus] = useState(null);
  const [unreadOnly, showUnread] = useState(false);
  const [user, set] = useState(() =>
      lookup(sessionStorage.oculusRecruiterStudentV1 || localStorage.oculusRecruiterStudentV1),
    ),
    [page, change] = useState(route),
    [dialog, modal] = useState(null),
    [today, tick] = useState(now);
  useEffect(() => {
    const onRoute = () => {
      change(route());
      modal(null);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onRoute);
    const timer = setInterval(() => tick(now()), 15000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("hashchange", onRoute);
    };
  }, []);
  function go(p, course = null) {
    if (p === "Campus Map") focus(course);
    showUnread(false);
    location.hash = encodeURIComponent(p);
    modal(null);
  }
  function login(u, remember) {
    save(u);
    (remember ? localStorage : sessionStorage).oculusRecruiterStudentV1 = u.id;
    set(u);
    go("Home");
  }
  if (!user) return <Auth {...{ login, lookup, save }} />;
  function logout() {
    showUnread(false);
    delete localStorage.oculusRecruiterStudentV1;
    delete sessionStorage.oculusRecruiterStudentV1;
    set(null);
    go("Home");
  }
  function update(p) {
    const u = { ...user, ...p };
    save(u);
    set(u);
  }
  const list = courses.filter((c) => user.ids.includes(c.id)),
    open = (c) =>
      modal(
        <>
          <Detail course={c} />
          <button className="secondary" onClick={() => go("Campus Map", c)}>
            View on Map
          </button>
          {list.includes(c) && (
            <button
              className="primary"
              onClick={() => modal(<CheckIn {...props} initial={c} />)}
            >
              Class QR Check-In
            </button>
          )}
        </>,
      );
  const props = { list, user, go, save: update, today, modal, open, logout };
  const active =
    page === "Change password"
      ? "Profile"
      : ["Slip", "Registration"].includes(page)
        ? "Courses"
        : page;
  return (
    <div className="shell">
      <aside>
        <Brand />
        <nav>
          {Object.entries(nav).map(([p, Icon]) => (
            <button
              key={p}
              aria-current={active === p ? "page" : undefined}
              onClick={() => go(p)}
            >
              <Icon />
              <span>{p}</span>
              {p === "Campus Map" && <span className="short">Map</span>}
              {p === "Announcements" && <span className="short">News</span>}
            </button>
          ))}
        </nav>
        <button onClick={logout}>
          <LogOut />
          Sign out
        </button>
      </aside>
      <div className="content">
        <header>
          <Brand />
          <h2>
            {page === "Home"
              ? "Dashboard"
              : page === "Slip"
                ? "Registration slip"
                : page}
          </h2>
          <div className="flex">
            <button
              className="bell"
              aria-label="Unread announcements"
              onClick={() => {
                go("Announcements");
                showUnread(true);
              }}
            >
              <Bell />
              {notices.length > user.read.length && <i />}
            </button>
            <button onClick={() => go("Profile")}>
              <Avatar u={user} />
              <div>
                {user.name}
                <small>{user.id}</small>
              </div>
            </button>
          </div>
        </header>
        <main className="workspace stack" key={page}>
          <h2 className="mobileTitle">{page}</h2>
          {page === "Home" ? (
            <Home {...props} />
          ) : page === "Campus Map" ? (
            <Campus {...props} target={target} />
          ) : page === "Timetable" ? (
            <Timetable {...props} />
          ) : page === "Announcements" ? (
            <section className="card">
              <News {...props} key={String(unreadOnly)} initial={unreadOnly} />
            </section>
          ) : page === "Slip" ? (
            <Slip {...props} />
          ) : active === "Courses" ? (
            <Courses {...props} register={page === "Registration"} />
          ) : (
            <div className={page === "Profile" ? "profileLayout" : ""}>
              {page === "Profile" && <Matric {...props} />}
              <Account {...props} password={page === "Change password"} />
            </div>
          )}
        </main>
      </div>
      {dialog && <Dialog close={() => modal(null)}>{dialog}</Dialog>}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);


