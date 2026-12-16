# Oculus UTS

Responsive student portal concept based on the original student screens. Built with React, Vite, Lucide and locally bundled Plus Jakarta Sans.

![Sign in](docs/login.png)

## Run locally

Use Node 24 or newer and npm. Run `npm ci`, then `npm run dev`. Open the localhost address printed by Vite.

Choose **Login as Demo Student** or sign in with **BCS0001** and **DemoOnly2027**. Recovery uses `bcs0001@student.example.edu` and opens a simulated link in the browser.

This is an independent portfolio prototype, not an official UTS service. Demo profile and contact details are fictional. The original screenshots and git history are not included. Use fictional information only. Browser storage holds demo records, uploaded photos and password digests. Anyone with local access can change these records. Clear site data to reset the demo. There is no university connection, secure authentication service, email delivery or live enrolment. New accounts use the same sample academic history. The supplied UTS seal is unchanged. The supplied atrium photograph is processed locally with Sobel contours, hatching and a stepped blue tonal palette. Check brand permissions before public use.

## Explore
![Dashboard](docs/home.png)

- Open the weekly timetable and select a class for its lecturer and room. The daily view and live class status use Malaysia time. A sample teaching week repeats across dates.
- Open Courses and choose Register courses. Mobile Computing conflicts with Database Systems. Add Human–Computer Interaction, review and confirm. The schedule and printable slip now include the new class.
- Filter announcements by Financial aid, search for voucher, download the notice or mark it unread. The bell opens unread announcements.
- Edit the profile, preview a photo or change the demo password.

## Student tools

Yin · BCS0001 · Bachelor of Computer Science (Hons) · Year 2, Semester 2 · University of Technology Sarawak (UTS), Sibu

- Flip the ID card in Home or Profile. The library barcode encodes the student ID. The QR pass encodes a demo marker, course and rotating time window. Neither grants access.
- Simulate one check-in per course per Malaysia calendar day. It adds one attendance and one held session. Safe Classes Remaining counts consecutive absences that would still leave at least 80% attendance. The threshold is a prototype assumption from the brief.
- Open a class and choose View on Map. The blueprint, routes, occupancy, schedule and prerequisites are illustrative. Week 1 starts on 5 October 2026 and a 14-week demo term repeats.
- Reserve or cancel an hourly library room or pod from Home or Campus Map. Attendance, reservations and profiles persist locally under the oculus-recruiter:v1 namespace. Sample data is bundled into the public build.

![Campus map](docs/map.png)

![Degree roadmap](docs/roadmap.png)

## Verify and deploy

Run `npm run build` then `npm test` with Google Chrome installed. Playwright tests the production preview at five viewport widths and generates fresh screenshots in docs. Run `npm run preview` for manual review.

Deploy the contents of **dist** to any HTTPS static host. Relative assets and hash navigation support repository subdirectories without rewrite rules. Do not open index.html directly from the filesystem.

## Design rationale

The original home grid put navigation ahead of current coursework. The dashboard now shows the day's classes and academic progress before shortcuts. A labeled desktop sidebar becomes bottom navigation at 900 px. The timetable uses the signed-in student's courses automatically. The announcement reader leads with the subject and source. Editable profile fields are separated from account credentials.


