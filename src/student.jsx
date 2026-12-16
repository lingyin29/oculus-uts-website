import React, { useState, useRef, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import JsBarcode from "jsbarcode";
import {
  QrCode,
  RotateCw,
  CalendarClock,
  Clock,
  CalendarDays,
} from "lucide-react";
import { now, shift, time, days } from "./data";
export const stamp = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export function useClock() {
  const [date, set] = useState(now);
  useEffect(() => {
    const timer = setInterval(() => set(now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return date;
}
function Ring({ ratio, label }) {
  return (
    <div className="ring">
      <svg viewBox="0 0 50 50" aria-hidden="true">
        <circle cx="25" cy="25" r="21" />
        <circle
          cx="25"
          cy="25"
          r="21"
          pathLength="100"
          strokeDasharray={ratio * 100 + " 100"}
        />
      </svg>
      {label}
    </div>
  );
}
export function Guard({ user, c }) {
  const plus = user.logs.filter((l) => l.course === c.code).length;
  const attended = ([8, 9, 10, 7, 9][c.id] ?? 8) + plus,
    total = 11 + plus;
  const safe = Math.floor((5 * attended - 4 * total) / 4);
  return (
    <div className="guard flex">
      <Ring
        ratio={attended / total}
        label={+((100 * attended) / total).toFixed(1) + "%"}
      />
      <div>
        {attended}/{total} attended
        <small>Safe Classes Remaining · {Math.max(safe, 0)}</small>
        {safe < 0 && (
          <small>Attend next {4 * total - 5 * attended} to reach 80%</small>
        )}
      </div>
    </div>
  );
}
export function CheckIn({ list, user, save, initial }) {
  const d = useClock(),
    [code, set] = useState(
      initial?.code ||
        list.find((c) => c.day === d.getDay())?.code ||
        list[0].code,
    );
  const [logs, update] = useState(user.logs);
  const c = list.find((c) => c.code === code),
    date = stamp(d),
    done = logs.find((l) => l.course === code && l.date === date);
  const seconds = 30 - (d.getSeconds() % 30);
  function confirm() {
    if (done) return;
    const next = [
      ...logs,
      { course: code, date, at: d.toTimeString().slice(0, 5) },
    ];
    save({ logs: next });
    update(next);
  }
  return (
    <>
      <h2>Class QR Check-In</h2>
      <select
        aria-label="Check-in course"
        value={code}
        onChange={(e) => set(e.target.value)}
      >
        {list.map((a) => (
          <option key={a.code} value={a.code}>
            {a.name}
          </option>
        ))}
      </select>
      <div className="qr">
        <QRCodeSVG
          value={["UTS-DEMO", code, date, Math.floor(d.getTime() / 30000)].join(
            "|",
          )}
          fgColor="#00227B"
          size={164}
          marginSize={3}
        />
        <div>
          <Ring ratio={seconds / 30} label={seconds + "s"} />
          <small>Refresh</small>
        </div>
      </div>
      <Guard c={c} user={{ ...user, logs }} />
      {done ? (
        <div role="status">
          Checked in · {done.date} at {done.at} MYT
        </div>
      ) : (
        <button className="primary" onClick={confirm}>
          Simulate Lecture Check-In
        </button>
      )}
      <small>
        Demo pass · One check-in per course each day. No campus records are
        changed.
      </small>
    </>
  );
}
export function Matric(props) {
  const { user: u, modal } = props,
    [back, flip] = useState(false),
    barcode = useRef();
  useEffect(() => {
    JsBarcode(barcode.current, u.id, {
      lineColor: "#0f294a",
      height: 48,
      displayValue: false,
      margin: 6,
    });
  }, [u.id]);
  function tilt(e) {
    if (e.pointerType === "touch") return;
    const el = e.currentTarget,
      r = el.getBoundingClientRect();
    el.style.setProperty(
      "--x",
      ((e.clientX - r.left) / r.width - 0.5) * 12 + "deg",
    );
    el.style.setProperty(
      "--y",
      (0.5 - (e.clientY - r.top) / r.height) * 12 + "deg",
    );
  }
  return (
    <section className="matric stack">
      <div
        className="tilt"
        onPointerMove={tilt}
        onPointerLeave={(e) => e.currentTarget.removeAttribute("style")}
      >
        <div className={"plastic " + (back ? "flipped" : "")}>
          <div className="face" aria-hidden={back}>
            <div className="between">
              <div className="flex">
                <img src="./images/uts-logo.png" alt="UTS" />
                STUDENT ID
              </div>
              <span>● Active</span>
            </div>
            <div className="flex">
              {u.photo && <img src={u.photo} alt="" />}
              <div>
                <h2>{u.name}</h2>
                <b>{u.id}</b>
              </div>
            </div>
            <div>
              {u.programme}
              <br />
              {u.year}
            </div>
            <div className="between">
              <b>UTS · SIBU</b>
              <span>BCS</span>
            </div>
          </div>
          <div className="face reverse" aria-hidden={!back}>
            <b>LIBRARY · {u.id}</b>
            <svg ref={barcode} aria-label="Library barcode" />
            <div>
              Campus access · Student
              <br />
              Emergency · {u.contact} {u.emergency}
            </div>
            <div>{u.campus}</div>
          </div>
        </div>
      </div>
      <div className="between wrap">
        <button type="button" aria-pressed={back} onClick={() => flip(!back)}>
          <RotateCw />
          Flip Card
        </button>
        <button
          type="button"
          className="primary"
          onClick={() => modal(<CheckIn {...props} />)}
        >
          <QrCode />
          Class QR Check-In
        </button>
      </div>
    </section>
  );
}
export function Pulse({ list }) {
  const d = useClock(),
    next = list
      .map((c) => {
        const starts = shift(d, (c.day - d.getDay() + 7) % 7);
        starts.setHours(c.hour);
        if (starts <= d) starts.setDate(starts.getDate() + 7);
        return { ...c, starts };
      })
      .sort((a, b) => a.starts - b.starts)[0];
  const diff = Math.ceil((next.starts - d) / 1000),
    count = [Math.floor(diff / 3600), Math.floor(diff / 60) % 60, diff % 60]
      .map((v) => String(v).padStart(2, "0"))
      .join(":");
  const week = 1 + Math.floor((shift(d, 0) - new Date(2026, 9, 5)) / 604800000);
  return (
    <div className="pulse between wrap">
      <em>
        <CalendarDays />
        Week {((((week - 1) % 14) + 14) % 14) + 1}
      </em>
      <div className="flex wrap">
        <Clock />
        Next · {next.name} · {next.room} <b>{count}</b>
      </div>
      <em>
        {days[next.day]} {time(next.hour)} MYT
      </em>
    </div>
  );
}
export function BookWidget(props) {
  const { user, modal } = props;
  return (
    <section className="card">
      <div className="between wrap">
        <h2>Study spaces</h2>
        <button onClick={() => modal(<Booking {...props} />)}>
          <CalendarClock />
          Book Study Room
        </button>
      </div>
      {user.bookings.length ? (
        user.bookings.map((b) => (
          <small className="reservation" key={b.key}>
            {b.room} · {b.date} · {time(b.hour)}
          </small>
        ))
      ) : (
        <p>Reserve a library room or an Oculus pod for an hour.</p>
      )}
    </section>
  );
}
const rooms = [
  "Library Discussion Room A",
  "Library Discussion Room B",
  ...Array.from({ length: 4 }, (_, i) => "Oculus Pod " + (i + 1)),
];
export function available(room, date, hour, items, d) {
  return (
    date >= stamp(d) &&
    (date !== stamp(d) || hour > d.getHours()) &&
    (hour + rooms.indexOf(room) + Number(date.slice(-2))) % 5 !== 0 &&
    !items.some((b) => b.date === date && b.hour === hour)
  );
}
export function Booking({ user, save, pod = false, startDate }) {
  const d = useClock(),
    [date, change] = useState(startDate || stamp(shift(d, 1))),
    [room, pick] = useState(rooms[pod ? 2 : 0]),
    [hour, set] = useState(null),
    [items, update] = useState(user.bookings),
    [note, say] = useState("");
  function commit(next, msg) {
    save({ bookings: next });
    update(next);
    say(msg);
    set(null);
  }
  function clear() {
    set(null);
    say("");
  }
  const free = (h) => date && available(room, date, h, items, d);
  return (
    <>
      <h2>Book Study Room</h2>
      <label>Room</label>
      <select
        aria-label="Room"
        value={room}
        onChange={(e) => {
          pick(e.target.value);
          clear();
        }}
      >
        {rooms.map((r) => (
          <option key={r}>{r}</option>
        ))}
      </select>
      <label htmlFor="date">Date · 1 hour, MYT</label>
      <input
        id="date"
        type="date"
        min={stamp(d)}
        value={date}
        onChange={(e) => {
          change(e.target.value);
          clear();
        }}
      />
      <div className="slots">
        {Array.from({ length: 12 }, (_, i) => i + 8).map((h) => (
          <button
            key={h}
            disabled={!free(h)}
            aria-pressed={hour === h}
            onClick={() => {
              set(h);
              say("");
            }}
          >
            {time(h)}
          </button>
        ))}
      </div>
      <button
        className="primary"
        disabled={hour === null || !free(hour)}
        onClick={() =>
          commit(
            [...items, { key: date + "-" + hour, date, hour, room }],
            "Reservation confirmed",
          )
        }
      >
        Confirm reservation
      </button>
      {note && <div role="status">{note}</div>}
      {items.map((b) => (
        <div className="between" key={b.key}>
          <small>
            {b.room}
            <br />
            {b.date} · {time(b.hour)}
          </small>
          <button
            onClick={() =>
              commit(
                items.filter((x) => x.key !== b.key),
                "Reservation cancelled",
              )
            }
          >
            Cancel booking
          </button>
        </div>
      ))}
    </>
  );
}
