# Gym management prototype (visual only)

Clickable UI prototype for a gym / sports-academy management app, based on the Aakar Gym module document.
Nothing is saved; all data is sample data and buttons only show the flow.

Run: `npm install && npm run dev`. Build a single shareable HTML file: `npm run build` (output in `dist/index.html`).

Structure, so it can grow into the real app:
- `src/data/types.ts`: data models (Student, Staff, Course, Attendance, Expense, Payment, Review)
- `src/data/mock.ts`: sample data
- `src/services/api.ts`: the only place screens get data from. Swap these functions for real API calls later.
- `src/components/ui.tsx`: shared component library (buttons, cards, tables, modals, scanner, report preview)
- `src/features/*`: one file per module (dashboard, admissions, attendance, expenses, performance, reports, settings)
- `src/lib/app.tsx`: navigation and the demo role switcher (Admin / Receptionist / Tutor)
