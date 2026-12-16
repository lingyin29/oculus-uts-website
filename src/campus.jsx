import React, { useState, useRef, useLayoutEffect } from "react";
import { MapPin, Footprints, CalendarClock } from "lucide-react";
import { Booking, useClock, available, stamp } from "./student";
import { courses } from "./data";
const places = [
  [
    "The Oculus Central Atrium",
    "Oculus",
    50,
    50,
    0,
    "Study pods · Information desk · Seating",
    4,
  ],
  [
    "School of Computing & Creative Media",
    "Computing",
    24,
    20,
    3,
    "Computer labs · Studios · Lecture rooms",
    0,
  ],
  [
    "UTS Library",
    "Library",
    76,
    20,
    4,
    "Discussion rooms · Printing · Quiet zone",
    2,
  ],
  [
    "Engineering Blocks",
    "Engineering",
    24,
    80,
    6,
    "Engineering labs · Workshops · Lecture halls",
    0,
  ],
  [
    "Student Hub & Cafeteria",
    "Student Hub",
    76,
    80,
    5,
    "Food court · Student services · Event hall",
    0,
  ],
];
export const block = (c) => [3, 1, 1, 1, 2, 1, 1, 4, 1][c.id];
export function Campus(props) {
  const { target, modal, user } = props,
    d = useClock(),
    [id, set] = useState(target ? block(target) : 0);
  const [name, , x, y, minutes, facilities, capacity] = places[id];
  const crowd = ["Quiet", "Moderate", "Busy"][
    (Math.floor(d.getTime() / 60000) + id) % 3
  ];
  const nextHour =
    d.getHours() < 7 || d.getHours() >= 19 ? 8 : d.getHours() + 1;
  const nextDate = stamp(
    d.getHours() >= 19
      ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)
      : d,
  );
  const count = Array.from({ length: capacity }, (_, i) =>
    id === 0
      ? "Oculus Pod " + (i + 1)
      : "Library Discussion Room " + (i ? "B" : "A"),
  ).filter(
    (room) =>
      available(room, nextDate, nextHour, [], d) &&
      !user.bookings.some(
        (b) => b.room === room && b.date === nextDate && b.hour === nextHour,
      ),
  ).length;
  return (
    <>
      <div className="mapLayout">
        <div className="plan">
          <svg
            viewBox="0 0 600 480"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <pattern
                id="lines"
                width="9"
                height="9"
                patternUnits="userSpaceOnUse"
              >
                <path d="M0 9L9 0" stroke="#93c5fd" />
              </pattern>
              <g id="hall" fill="url(#lines)" stroke="#2563eb" strokeWidth="2">
                <path d="M-106 -61H106V56H66V-24H-66V56H-106Z" />
                <path d="M-105 -42H105M-86 -23V55M86 -23V55" />
              </g>
            </defs>
            <path
              d="M144 96V384H456V96ZM144 240H456M300 96V384"
              fill="none"
              stroke="#bfdbfe"
              strokeWidth="20"
            />
            <path
              d="M144 96V384H456V96ZM144 240H456M300 96V384"
              stroke="white"
              strokeWidth="2"
              strokeDasharray="8 6"
              fill="none"
            />
            <use href="#hall" transform="translate(144 96)" />
            <use href="#hall" transform="translate(456 96)" />
            <use href="#hall" transform="translate(144 384) rotate(180)" />
            <use href="#hall" transform="translate(456 384) rotate(180)" />
            <circle cx="300" cy="240" r="81" stroke="#2563eb" fill="#eff6ff" />
            {Array.from({ length: 16 }, (_, i) => (
              <path
                key={i}
                d="M300 159L320 192L331 165"
                stroke="#3b82f6"
                fill="none"
                transform={"rotate(" + i * 22.5 + " 300 240)"}
              />
            ))}
            <path
              d={"M300 240 H" + x * 6 + " V" + y * 4.8}
              stroke="#1d4ed8"
              strokeWidth="5"
              strokeDasharray="8 5"
              fill="none"
            />
          </svg>
          {places.map(([full, short, x, y], i) => (
            <button
              key={i}
              style={{ left: x + "%", top: y + "%" }}
              aria-label={full}
              aria-pressed={i === id}
              onClick={() => set(i)}
            >
              <MapPin />
              {short}
            </button>
          ))}
        </div>
        <section className="stack card">
          <em>
            ● {crowd} · {d.toTimeString().slice(0, 5)} MYT
          </em>
          <h2>{name}</h2>
          {target && block(target) === id && (
            <b>
              {target.name} · {target.room}
            </b>
          )}
          <div className="flex">
            <Footprints />
            {minutes
              ? minutes + " min from The Oculus"
              : "Walking route starts here"}
          </div>
          <div>
            <b>Facilities</b>
            <p>{facilities}</p>
            <b>
              {capacity
                ? count +
                  " / " +
                  capacity +
                  (id === 2 ? " rooms" : " pods") +
                  " available at " +
                  String(nextHour).padStart(2, "0") +
                  ":00" +
                  (nextDate !== stamp(d) ? " tomorrow" : "")
                : "No study pods here"}
            </b>
          </div>
          <button
            className="primary"
            onClick={() =>
              modal(<Booking {...props} pod={id === 0} startDate={nextDate} />)
            }
          >
            <CalendarClock />
            Book Study Room
          </button>
          <small>
            Demo schematic · Simulated occupancy, availability and walking
            times. Rooms open 08:00–20:00.
          </small>
        </section>
      </div>
    </>
  );
}
const foundations = [
  "Programming Fundamentals",
  "Discrete Mathematics",
  "Computer Architecture",
  "Communication Skills",
].map((name, i) => ({ name, code: "BCS1" + (i + 1) + "13", req: [], year: 1 }));
const core = courses.map((c, i) => ({
  ...c,
  year: 2,
  req: [[0, 1], [1], [0], [2], [3], [0], [0], [3], [1]][i].map(
    (n) => foundations[n].code,
  ),
}));
const advanced = [
  "Algorithm Design",
  "Data Analytics",
  "Final Year Project",
  "Cloud Computing",
  "Professional Practice",
].map((name, i) => ({
  name,
  code: "BCS4" + (i + 1) + "13",
  year: 3,
  req: [[0], [1], [2, 4], [3], [4]][i].map((n) => core[n].code),
}));
export function Roadmap({ user }) {
  const nodes = [
    ...foundations,
    ...core.filter((c) => c.id < 5 || user.ids.includes(c.id)),
    ...advanced,
  ];
  const [selected, pick] = useState(core[0].code),
    ref = useRef(),
    [paths, draw] = useState([]);
  const focus = nodes.find((n) => n.code === selected);
  const before = nodes.filter((n) => focus.req.includes(n.code)),
    after = nodes.filter((n) => n.req.includes(selected));
  useLayoutEffect(() => {
    const el = ref.current;
    function render() {
      const rect = el.getBoundingClientRect(),
        col = innerWidth <= 720;
      const point = (id) =>
        el.querySelector('[data-code="' + id + '"]').getBoundingClientRect();
      draw(
        nodes.flatMap((n) =>
          n.req.map((r) => {
            const a = point(r),
              b = point(n.code);
            const x = (col ? a.x + a.width / 2 : a.right) - rect.left,
              y = (col ? a.bottom : a.y + a.height / 2) - rect.top,
              X = (col ? b.x + b.width / 2 : b.left) - rect.left,
              Y = (col ? b.y : b.y + b.height / 2) - rect.top;
            return {
              a: r,
              b: n.code,
              d:
                "M" +
                x +
                " " +
                y +
                (col
                  ? " V" + (y + Y) / 2 + " H" + X + " V" + Y
                  : " H" + (x + X) / 2 + " V" + Y + " H" + X),
            };
          }),
        ),
      );
    }
    const obs = new ResizeObserver(render);
    obs.observe(el);
    render();
    return () => obs.disconnect();
  }, []);
  return (
    <section className="card stack">
      <h2>{user.programme}</h2>
      <small>
        Sample degree pathway · Select a course to explore its prerequisites and
        what it unlocks.
      </small>
      <div className="routeInfo">
        <b>{focus.name}</b>
        <div>
          Requires ·{" "}
          {before.map((n) => n.name).join(", ") || "No prerequisites"}
        </div>
        <div>
          Unlocks ·{" "}
          {after.map((n) => n.name).join(", ") || "No further requirements"}
        </div>
      </div>
      <div className="graph" ref={ref}>
        <svg aria-hidden="true">
          {paths
            .sort(
              (a, b) =>
                Number([a.a, a.b].includes(selected)) -
                Number([b.a, b.b].includes(selected)),
            )
            .map((p) => (
              <path
                key={p.a + p.b}
                d={p.d}
                stroke={[p.a, p.b].includes(selected) ? "#1d4ed8" : "#bfdbfe"}
                strokeWidth="2"
                fill="none"
              />
            ))}
        </svg>
        {[1, 2, 3].map((y) => (
          <div key={y}>
            <b>Year {y}</b>
            {nodes
              .filter((n) => n.year === y)
              .map((n) => {
                const status =
                  y === 1
                    ? "Completed"
                    : user.ids.includes(n.id)
                      ? "Current semester"
                      : "Planned";
                return (
                  <button
                    key={n.code}
                    data-code={n.code}
                    className={
                      status.split(" ")[0] +
                      (before.includes(n) || after.includes(n)
                        ? " related"
                        : "")
                    }
                    aria-pressed={n.code === selected}
                    onClick={() => pick(n.code)}
                  >
                    {n.name}
                    <small>
                      {status} · {n.code}
                    </small>
                  </button>
                );
              })}
          </div>
        ))}
      </div>
    </section>
  );
}
