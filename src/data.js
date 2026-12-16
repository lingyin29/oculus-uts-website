export const courses = [
  ["BCS2213", "Data Structures", "Dr Alice Wong", "Lab B2", 1, 9, "Core"],
  [
    "BCS2233",
    "Database Systems",
    "Dr James Lau",
    "Lecture Hall 3",
    2,
    9,
    "Core",
  ],
  [
    "BCS2253",
    "Software Engineering",
    "Dr Sarah Ling",
    "Room A204",
    2,
    14,
    "Core",
  ],
  ["BCS2143", "Computer Networks", "Dr Adrian Tan", "Lab A1", 3, 11, "Core"],
  ["UCS2023", "Academic Writing", "Ms Nora Ali", "Room C12", 4, 10, "UCS"],
  [
    "BCS3113",
    "Human–Computer Interaction",
    "Dr Mei Lee",
    "Studio 2",
    5,
    10,
    "Elective",
  ],
  ["BCS3133", "Mobile Computing", "Dr Roy Goh", "Lab A1", 2, 10, "Elective"],
  ["MPU3213", "Community Engagement", "Mr Daniel Loh", "Hall 1", 3, 14, "MPU"],
  [
    "BCS3223",
    "Computer Graphics",
    "Dr Sara Sim",
    "Studio 2",
    4,
    14,
    "Elective",
  ],
].map(([code, name, lecturer, room, day, hour, type], id) => ({
  id,
  code,
  name,
  lecturer,
  room,
  day,
  hour,
  type,
  credits: 3,
}));
export const notices = [
  [
    "Financial aid",
    "UTS Bursary Scheme for Foundation",
    "Student Finance",
    "Foundation students can apply for the semester bursary from 1 to 21 December. Check that your latest GPA and mailing address are up to date before applying.\n\nSubmit your registration number and programme details to Student Finance. Keep the confirmation for your records. No printed result slip is required.",
  ],
  [
    "Academic",
    "Course registration for Semester 2",
    "Academic Office",
    "Review your study plan and register by 22 December. Select up to 21 credits and check your timetable for clashes.\n\nAfter confirming your courses, save a copy of your registration slip. Contact your programme adviser if a required course is unavailable.",
  ],
  [
    "Campus",
    "Extended library opening hours",
    "Library Services",
    "The library will stay open until 10 pm on weekdays during revision week. Bring your student card for after-hours access. Group rooms can be booked at the front desk.",
  ],
  [
    "Financial aid",
    "RM300 Application Fee Voucher Redemption Guidelines",
    "Admissions",
    "Present the voucher code and your application reference to Admissions before paying your application fee. Each code may be redeemed once. Save the receipt with your offer letter.",
  ],
  [
    "Campus",
    "Improve UTS together · Student feedback",
    "Student Affairs",
    "Tell us about teaching, facilities and student services. Look for the anonymous survey in your university inbox and submit one response by the end of the month.",
  ],
  [
    "Academic",
    "Accessing statements and invoices",
    "Student Finance",
    "Request an electronic statement from Student Finance using your university email. Include your student ID and the semester you need.",
  ],
].map(([category, title, author, body], id) => ({
  id,
  category,
  title,
  author,
  body,
  date: [12, 10, 8, 5, 3, 1][id] + " Dec 2026",
}));
export const demo = {
  name: "Yin",
  id: "BCS0001",
  email: "bcs0001@student.example.edu",
  programme: "Bachelor of Computer Science (Hons)",
  campus: "University of Technology Sarawak (UTS), Sibu",
  year: "Year 2, Semester 2",
  logs: [],
  bookings: [],
  phone: "+1 202 555 0101",
  address: "Sibu, Sarawak",
  contact: "Jordan Tan",
  emergency: "+1 202 555 0102",
  photo: "",
  read: [],
  ids: [0, 1, 2, 3, 4],
};
export const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const time = (h) => String(h).padStart(2, "0") + ":00";
export const slot = (c) =>
  days[c.day] + " · " + time(c.hour) + " – " + time(c.hour + 2);
export const credits = (list) => list.reduce((n, c) => n + c.credits, 0);
export const clash = (a, b) => a.day === b.day && Math.abs(a.hour - b.hour) < 2;
export const dateLabel = (d, weekday = "short") =>
  d.toLocaleDateString("en-GB", { weekday, day: "numeric", month: "short" });
export const shift = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const now = () =>
  new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Kuala_Lumpur" }),
  );
