import { Guard, CheckIn } from "./student";
import { Roadmap } from "./campus";
import React, { useState } from "react";
import {
  Printer,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Plus,
  Minus,
} from "lucide-react";
import {
  courses,
  credits,
  days,
  time,
  slot,
  dateLabel,
  shift,
  clash,
} from "./data";
import { Brand } from "./auth";
export function Classes({ list, day, today, open }) {
  const sessions = list
    .filter((c) => c.day === day.getDay())
    .sort((a, b) => a.hour - b.hour);
  return sessions.length ? (
    sessions.map((c) => {
      const hour = (today - shift(day, 0)) / 3600000;
      return (
        <button className="row" key={c.id} onClick={() => open(c)}>
          <div>
            {time(c.hour)}
            <small>{time(c.hour + 2)}</small>
          </div>
          <div className="grow">
            {c.name}
            <small>
              {c.code} · {c.room}
            </small>
          </div>
          {hour >= 0 && hour < 24 && (
            <em>
              {hour < c.hour
                ? "Upcoming"
                : hour < c.hour + 2
                  ? "Live"
                  : "Ended"}
            </em>
          )}
          <ChevronRight />
        </button>
      );
    })
  ) : (
    <p>No classes scheduled for {dateLabel(day)}.</p>
  );
}
export function Timetable({ list, today, open }) {
  const [weekly, toggle] = useState(innerWidth > 760),
    [offset, set] = useState(0);
  const day = shift(today, offset),
    monday = shift(day, -((day.getDay() + 6) % 7)),
    step = weekly ? 7 : 1;
  return (
    <section className="card">
      <div className="between wrap">
        <div className="tabs">
          {["Week", "Day"].map((x, i) => (
            <button
              key={x}
              className={weekly === !i ? "active" : ""}
              onClick={() => toggle(!i)}
            >
              {x}
            </button>
          ))}
        </div>
        <div className="flex">
          <button aria-label="Previous" onClick={() => set(offset - step)}>
            <ChevronLeft />
          </button>
          <b>
            {weekly
              ? dateLabel(monday) + " – " + dateLabel(shift(monday, 6))
              : dateLabel(day, "long")}{" "}
            {day.getFullYear()}
          </b>
          <button aria-label="Next" onClick={() => set(offset + step)}>
            <ChevronRight />
          </button>
        </div>
        <button onClick={() => set(0)}>Today</button>
      </div>
      {weekly ? (
        <div className="scroll">
          <div className="week">
            <span>MYT</span>
            {days.slice(1, 6).map((d, i) => (
              <button
                key={d}
                className={
                  shift(monday, i).toDateString() === today.toDateString()
                    ? "active"
                    : ""
                }
                onClick={() => {
                  set(offset - ((day.getDay() + 6) % 7) + i);
                  toggle(false);
                }}
              >
                {d} {shift(monday, i).getDate()}
              </button>
            ))}
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} style={{ gridRow: i + 2, gridColumn: 1 }}>
                {time(i + 8)}
              </span>
            ))}
            {list.map((c) => (
              <button
                className="event"
                key={c.id}
                onClick={() => open(c)}
                style={{
                  gridRow: c.hour - 6 + " / span 2",
                  gridColumn: c.day + 1,
                }}
              >
                <small>
                  {time(c.hour)} – {time(c.hour + 2)}
                </small>
                {c.name}
                <small>{c.room}</small>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <Classes {...{ day, list, today, open }} />
      )}
    </section>
  );
}
export function Detail({ course: c }) {
  return (
    <>
      <em>
        {c.code} · {c.credits} credits
      </em>
      <h2>{c.name}</h2>
      <p>
        {c.type} · {c.lecturer}
      </p>
      <div className="flex">
        <Clock />
        {slot(c)}
      </div>
      <div className="flex">
        <MapPin />
        {c.room}
      </div>
    </>
  );
}
export function Courses({ list, user, go, open, save, register, modal }) {
  const [road, toggle] = useState(false);
  const [ids, set] = useState(user.ids),
    [query, search] = useState("");
  const draft = courses.filter((c) => ids.includes(c.id)),
    total = credits(draft);
  const rows = (register ? courses : list).filter((c) =>
    [c.code, c.name, c.lecturer, c.type]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  function review() {
    modal(
      <>
        <h2>Confirm registration</h2>
        <p>{total} credits · Semester 2, 2026/27</p>
        {courses
          .filter((c) => ids.includes(c.id) !== user.ids.includes(c.id))
          .map((c) => (
            <b key={c.id}>
              {ids.includes(c.id) ? "Add" : "Drop"} · {c.name}
            </b>
          ))}
        <button
          className="primary"
          onClick={() => {
            save({ ids });
            modal(null);
            go("Courses");
          }}
        >
          Confirm changes
        </button>
      </>,
    );
  }
  return (
    <>
      {!register && (
        <div className="tabs academic">
          <button
            className={!road ? "active" : ""}
            onClick={() => toggle(false)}
          >
            Enrolled
          </button>
          <button className={road ? "active" : ""} onClick={() => toggle(true)}>
            Degree Roadmap
          </button>
        </div>
      )}
      {road ? (
        <Roadmap user={user} />
      ) : (
        <section className="card">
          <div className="between wrap">
            <h2>
              {draft.length} courses · {total} credits
            </h2>
            {register ? (
              <div className="flex">
                <button onClick={() => go("Courses")}>Cancel</button>
                <button
                  className="primary"
                  disabled={
                    !total ||
                    courses.every(
                      (c) => ids.includes(c.id) === user.ids.includes(c.id),
                    )
                  }
                  onClick={review}
                >
                  Review changes
                </button>
              </div>
            ) : (
              <div className="flex wrap">
                <button onClick={() => go("Slip")}>
                  <Printer />
                  Registration slip
                </button>
                <button className="primary" onClick={() => go("Registration")}>
                  Register courses
                </button>
              </div>
            )}
          </div>
          {register && (
            <p>
              Select up to 21 credits. Review to confirm additions and drops.
            </p>
          )}
          <input
            type="search"
            placeholder="Search courses or lecturers"
            aria-label="Search courses"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {!register && (
            <p>
              Attendance · 80% exam threshold. Safe classes count consecutive
              absences you can take while staying at 80% or above.
            </p>
          )}
          {rows.map((c) => {
            const added = ids.includes(c.id),
              conflict = draft.find((a) => clash(a, c)),
              reason = added
                ? ""
                : conflict
                  ? "Clash · " + conflict.code
                  : total + c.credits > 21
                    ? "Credit limit"
                    : "";
            return (
              <div key={c.id} className="row courseRow">
                <button className="grow block" onClick={() => open(c)}>
                  {c.name}
                  <small>
                    {c.code} · {c.credits} credits · {c.lecturer}
                  </small>
                  <small>
                    {slot(c)} · {c.room}
                  </small>
                </button>
                {register ? (
                  <button
                    className="chip"
                    disabled={!!reason}
                    onClick={() =>
                      set(
                        added
                          ? ids.filter((id) => id !== c.id)
                          : [...ids, c.id],
                      )
                    }
                  >
                    {reason ||
                      (added ? (
                        <>
                          <Minus />
                          Drop
                        </>
                      ) : (
                        <>
                          <Plus />
                          Add
                        </>
                      ))}
                  </button>
                ) : (
                  <div className="flex wrap">
                    <Guard c={c} user={user} />
                    <button
                      className="chip"
                      onClick={() =>
                        modal(<CheckIn {...{ list, user, save }} initial={c} />)
                      }
                    >
                      Check in
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          {!rows.length && <p>No matching courses.</p>}
        </section>
      )}
    </>
  );
}
export function Slip({ user, list, go }) {
  return (
    <section className="card slip">
      <Brand />
      <h2>Course registration slip</h2>
      <p>
        {user.year} · {user.programme}
        <br />
        {user.campus} · {user.email}
      </p>
      <b>
        {user.name} · {user.id}
      </b>
      {list.map((c) => (
        <div className="row" key={c.id}>
          <div>
            {c.code} · {c.name}
            <small>
              {slot(c)} · {c.room} · {c.lecturer}
            </small>
          </div>
          {c.credits} credits
        </div>
      ))}
      <p>
        {credits(list)} total credits · Sample record for demonstration only
      </p>
      <div className="between">
        <button onClick={() => go("Courses")}>Back to courses</button>
        <button className="primary" onClick={() => window.print()}>
          <Printer />
          Print / Save PDF
        </button>
      </div>
    </section>
  );
}
