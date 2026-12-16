# Gym management prototype (visual only)

Clickable UI prototype for a gym / sports-academy management app, based on the Aakar Gym module document. Light, mobile-app style: grey background, white rounded cards, black pill buttons, lime highlights, a black + button (bottom tab bar on phones). A switch in the header (sun / moon; under More on phones) flips to the earlier dark "Classic" look; the choice is remembered in the browser.
Nothing is saved; all data is sample data and buttons only show the flow.

Run: `npm install && npm run dev`. Build a single shareable HTML file: `npm run build` (output in `dist/index.html`).

## Features

Everything below is **visual only**: screens and buttons show each flow with sample data. Nothing is saved, no real fingerprint device is read, and no email or Excel file is actually sent.

### From the Aakar Gym document

**1. Admission**
| Feature | Where in the UI |
|---|---|
| Student details (name, address, DOB, phone, ID proof, emergency contact) | Admissions › New admission, step 1 |
| Student photo | New admission, step 2 |
| Student fingerprint | New admission, step 3 |
| Course, batch and fees | New admission, step 4; Admissions › Fees tab |
| Staff details and fingerprint | Admissions › Staff tab › Add staff, steps 1 and 2 |
| Staff salary | Add staff, step 3; Admissions › Salaries tab |

**2. Attendance**
| Feature | Where in the UI |
|---|---|
| Daily attendance from the fingerprint log | Attendance › Sync device, device log |
| Daily report to admin by email, as Excel | Attendance › Send daily report |
| Monthly report, used for staff performance | Attendance › Monthly view › Send monthly report |

**3. Inventory (daily expenses)**
| Feature | Where in the UI |
|---|---|
| Daily expenses entered by the receptionist | Expenses |
| End-of-day Excel report to admin | Expenses › Send end-of-day report |

The document's "Inventory" module only describes daily expenses, so the page is named Expenses. Stock tracking (equipment, supplements) is not included.

**4. Settings**
| Feature | Where in the UI |
|---|---|
| Courses with coach, fee and duration | Settings › Courses & fees › Add / edit course |

**5. Performance review**
| Feature | Where in the UI |
|---|---|
| Monthly review per tutor, scored 0 to 100 | Performance (score ring per tutor) |
| Inputs from the receptionist or the tutor's students | Performance › front desk review and student feedback forms |
| Monthly reviews sent to administration | Performance › Send monthly reports |

### Extras beyond the document

- **Dashboard**: fees collected, members, attendance and staff stats; fees vs expenses chart; live gym capacity; tutor scores; courses; member list sorted by expiry with fees-due status. Quick buttons for New admission and Mark attendance.
- **Role switcher** ("View as" in the header): Admin, Receptionist and Tutor each see only their pages. Tutors get their own dashboard with their score.
- **Online fees and reminders** (optional add-on): pay by UPI from a WhatsApp link, reminders before the due date, Send payment link on fees due.
- **Reports page**: every report in one place (daily and monthly attendance, daily expenses, fees collection, salary sheet, staff performance, admissions and renewals), each downloadable as Excel or emailed, with a date range filter.
- **Manual attendance**: for when a fingerprint scan fails; manual entries are flagged for the admin.
- **Membership renewal**, **print receipt** and **WhatsApp welcome message** after admission.
- **Bill photo** on expense entries.
- **Extra settings tabs**: Staff roles, Report emails (who gets reports, time, Excel or PDF), Fingerprint devices, and Gym details.
- **Notifications** bell in the header, and a mobile layout.

Structure, so it can grow into the real app:
- `src/data/types.ts`: data models (Student, Staff, Course, Attendance, Expense, Payment, Review)
- `src/data/mock.ts`: sample data
- `src/services/api.ts`: the only place screens get data from. Swap these functions for real API calls later.
- `src/components/ui.tsx`: shared component library (buttons, cards, tables, modals, scanner, report preview)
- `src/features/*`: one file per module (dashboard, admissions, attendance, expenses, performance, reports, settings)
- `src/lib/app.tsx`: navigation and the demo role switcher (Admin / Receptionist / Tutor)
