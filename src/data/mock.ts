// Sample data for the prototype. Replace with real API responses later (see services/api.ts).
import type {
  AttendanceEntry, Course, Expense, MonthlyFinance, Payment, PerformanceReview, Staff, Student,
} from './types'

export const TODAY = '2026-12-15'

export const staff: Staff[] = [
  { id: 'T1', name: 'Rohit Verma', role: 'Tutor', phone: '98260 11223', email: 'rohit@aakargym.in', salary: 28000, experienceYears: 6, skills: ['Strength', 'Powerlifting', 'Nutrition'], fingerprint: true, score: 92, joinedOn: '2021-04-02' },
  { id: 'T2', name: 'Kavya Nair', role: 'Tutor', phone: '98931 44556', email: 'kavya@aakargym.in', salary: 24000, experienceYears: 4, skills: ['Yoga', 'Pilates', 'Mobility'], fingerprint: true, score: 88, joinedOn: '2022-07-15' },
  { id: 'T3', name: 'Arjun Singh', role: 'Tutor', phone: '99070 22113', email: 'arjun@aakargym.in', salary: 26000, experienceYears: 5, skills: ['Boxing', 'Kickboxing', 'HIIT'], fingerprint: true, score: 81, joinedOn: '2022-01-10' },
  { id: 'T4', name: 'Meera Joshi', role: 'Tutor', phone: '97520 77889', email: 'meera@aakargym.in', salary: 22000, experienceYears: 3, skills: ['Zumba', 'Aerobics', 'Dance'], fingerprint: false, score: 74, joinedOn: '2023-09-01' },
  { id: 'T5', name: 'Vikram Rao', role: 'Tutor', phone: '98270 66554', email: 'vikram@aakargym.in', salary: 25000, experienceYears: 7, skills: ['Swimming', 'Endurance'], fingerprint: true, score: 63, joinedOn: '2020-11-20' },
  { id: 'S1', name: 'Pooja Sahu', role: 'Receptionist', phone: '94252 33445', email: 'pooja@aakargym.in', salary: 16000, experienceYears: 2, skills: ['Front desk', 'Billing'], fingerprint: true, score: 86, joinedOn: '2024-02-12' },
  { id: 'S2', name: 'Anil Gupta', role: 'Manager', phone: '98261 99887', email: 'anil@aakargym.in', salary: 35000, experienceYears: 9, skills: ['Operations'], fingerprint: true, score: 90, joinedOn: '2019-06-01' },
]

export const courses: Course[] = [
  { id: 'C1', name: 'Strength & Conditioning', coachId: 'T1', feeMonthly: 1800, durationMonths: 3, timings: '6–8 AM, 6–8 PM', color: 'lime' },
  { id: 'C2', name: 'Yoga & Pilates', coachId: 'T2', feeMonthly: 1500, durationMonths: 3, timings: '7–8 AM', color: 'purple' },
  { id: 'C3', name: 'Boxing & Kickboxing', coachId: 'T3', feeMonthly: 2200, durationMonths: 6, timings: '5–7 PM', color: 'orange' },
  { id: 'C4', name: 'Zumba & Aerobics', coachId: 'T4', feeMonthly: 1200, durationMonths: 1, timings: '8–9 AM', color: 'mint' },
  { id: 'C5', name: 'Swimming', coachId: 'T5', feeMonthly: 2500, durationMonths: 3, timings: '6–9 AM', color: 'sun' },
]

const s = (id: string, name: string, email: string, phone: string, age: number, courseId: string, joinedOn: string, expiresOn: string, status: Student['status'], feesDue: number, lastVisit: string, fingerprint = true, address = 'Shankar Nagar, Raipur'): Student =>
  ({ id, name, email, phone, age, courseId, joinedOn, expiresOn, status, feesDue, lastVisit, fingerprint, address })

export const students: Student[] = [
  s('M101', 'Aarav Sharma', 'aarav.s@gmail.com', '98271 10101', 24, 'C1', '2026-09-01', '2026-12-31', 'active', 0, 'Today'),
  s('M102', 'Ishita Patel', 'ishita.p@gmail.com', '98271 20202', 29, 'C2', '2026-10-05', '2027-01-04', 'active', 0, 'Today'),
  s('M103', 'Kabir Mehta', 'kabir.m@yahoo.com', '98271 30303', 19, 'C3', '2026-06-10', '2026-12-18', 'due', 2200, 'Yesterday'),
  s('M104', 'Ananya Iyer', 'ananya.i@gmail.com', '98271 40404', 33, 'C4', '2026-11-20', '2026-12-19', 'due', 1200, 'Today'),
  s('M105', 'Rahul Dubey', 'rahul.d@outlook.com', '98271 50505', 27, 'C1', '2026-03-15', '2026-11-30', 'inactive', 3600, '2 weeks ago', false),
  s('M106', 'Sneha Kulkarni', 'sneha.k@gmail.com', '98271 60606', 22, 'C5', '2026-10-01', '2026-12-31', 'active', 0, 'Today'),
  s('M107', 'Devansh Tiwari', 'devansh.t@gmail.com', '98271 70707', 17, 'C3', '2026-08-01', '2027-01-31', 'active', 0, 'Yesterday'),
  s('M108', 'Priya Chandrakar', 'priya.c@gmail.com', '98271 80808', 41, 'C2', '2026-07-12', '2026-12-20', 'due', 1500, 'Today'),
  s('M109', 'Yash Agrawal', 'yash.a@gmail.com', '98271 90909', 25, 'C1', '2026-12-01', '2027-02-28', 'active', 0, 'Today'),
  s('M110', 'Nisha Verma', 'nisha.v@gmail.com', '98272 10110', 30, 'C4', '2026-05-01', '2026-11-15', 'inactive', 1200, '1 month ago', false),
  s('M111', 'Aditya Banerjee', 'aditya.b@gmail.com', '98272 11111', 21, 'C5', '2026-09-20', '2026-12-22', 'due', 2500, 'Yesterday'),
  s('M112', 'Riya Thakur', 'riya.t@gmail.com', '98272 12112', 26, 'C1', '2026-11-02', '2027-02-01', 'active', 0, 'Today'),
]

export const attendanceToday: AttendanceEntry[] = [
  { personId: 'M101', kind: 'student', checkIn: '06:04', checkOut: '07:40', status: 'present', source: 'fingerprint' },
  { personId: 'M102', kind: 'student', checkIn: '07:01', checkOut: '08:02', status: 'present', source: 'fingerprint' },
  { personId: 'M103', kind: 'student', status: 'absent', source: 'fingerprint' },
  { personId: 'M104', kind: 'student', checkIn: '08:12', status: 'late', source: 'fingerprint' },
  { personId: 'M105', kind: 'student', status: 'absent', source: 'fingerprint' },
  { personId: 'M106', kind: 'student', checkIn: '06:20', checkOut: '07:35', status: 'present', source: 'fingerprint' },
  { personId: 'M107', kind: 'student', status: 'absent', source: 'fingerprint' },
  { personId: 'M108', kind: 'student', checkIn: '07:05', status: 'manual', source: 'manual' },
  { personId: 'M109', kind: 'student', checkIn: '06:01', checkOut: '07:55', status: 'present', source: 'fingerprint' },
  { personId: 'M110', kind: 'student', status: 'absent', source: 'fingerprint' },
  { personId: 'M111', kind: 'student', status: 'absent', source: 'fingerprint' },
  { personId: 'M112', kind: 'student', checkIn: '06:30', status: 'present', source: 'fingerprint' },
  { personId: 'T1', kind: 'staff', checkIn: '05:48', status: 'present', source: 'fingerprint' },
  { personId: 'T2', kind: 'staff', checkIn: '06:52', status: 'present', source: 'fingerprint' },
  { personId: 'T3', kind: 'staff', status: 'absent', source: 'fingerprint' },
  { personId: 'T4', kind: 'staff', checkIn: '07:58', status: 'manual', source: 'manual' },
  { personId: 'T5', kind: 'staff', checkIn: '06:15', status: 'late', source: 'fingerprint' },
  { personId: 'S1', kind: 'staff', checkIn: '05:55', status: 'present', source: 'fingerprint' },
  { personId: 'S2', kind: 'staff', checkIn: '09:10', status: 'present', source: 'fingerprint' },
]

export const expenses: Expense[] = [
  { id: 'E1', date: TODAY, time: '08:15', category: 'Refreshments', description: 'Drinking water cans (10)', amount: 400, addedBy: 'Pooja Sahu' },
  { id: 'E2', date: TODAY, time: '10:40', category: 'Maintenance', description: 'Treadmill belt repair', amount: 1800, addedBy: 'Pooja Sahu' },
  { id: 'E3', date: TODAY, time: '12:05', category: 'Supplies', description: 'Cleaning supplies', amount: 650, addedBy: 'Pooja Sahu' },
  { id: 'E4', date: TODAY, time: '16:30', category: 'Utilities', description: 'Internet recharge', amount: 999, addedBy: 'Anil Gupta' },
  { id: 'E5', date: '2026-12-14', time: '09:00', category: 'Equipment', description: 'Resistance bands set', amount: 2400, addedBy: 'Anil Gupta' },
  { id: 'E6', date: '2026-12-14', time: '18:20', category: 'Refreshments', description: 'Protein shakes stock', amount: 3200, addedBy: 'Pooja Sahu' },
  { id: 'E7', date: '2026-12-13', time: '11:10', category: 'Utilities', description: 'Electricity bill (part)', amount: 5400, addedBy: 'Anil Gupta' },
]

export const payments: Payment[] = [
  { id: 'P1', personId: 'M109', kind: 'fee', amount: 5400, date: '2026-12-01', mode: 'UPI', note: '3 months, Strength & Conditioning' },
  { id: 'P2', personId: 'M112', kind: 'fee', amount: 5400, date: '2026-11-02', mode: 'Cash', note: '3 months' },
  { id: 'P3', personId: 'M102', kind: 'fee', amount: 4500, date: '2026-10-05', mode: 'Card', note: '3 months' },
  { id: 'P4', personId: 'M101', kind: 'fee', amount: 1800, date: '2026-12-01', mode: 'UPI', note: 'December' },
  { id: 'P5', personId: 'T1', kind: 'salary', amount: 28000, date: '2026-12-01', mode: 'Bank transfer', note: 'November salary' },
  { id: 'P6', personId: 'T2', kind: 'salary', amount: 24000, date: '2026-12-01', mode: 'Bank transfer', note: 'November salary' },
  { id: 'P7', personId: 'S1', kind: 'salary', amount: 16000, date: '2026-12-01', mode: 'Bank transfer', note: 'November salary' },
]

export const finance: MonthlyFinance[] = [
  { month: 'Jul', fees: 182000, expenses: 64000 },
  { month: 'Aug', fees: 196000, expenses: 71000 },
  { month: 'Sep', fees: 174000, expenses: 58000 },
  { month: 'Oct', fees: 215000, expenses: 69000 },
  { month: 'Nov', fees: 228000, expenses: 74000 },
  { month: 'Dec', fees: 141000, expenses: 39000 },
]

export const reviewFactors = [
  { key: 'attendance', label: 'Attendance & punctuality', filledBy: 'System' as const },
  { key: 'discipline', label: 'Discipline at work', filledBy: 'Receptionist' as const },
  { key: 'teaching', label: 'Teaching quality', filledBy: 'Students' as const },
  { key: 'progress', label: 'Student progress', filledBy: 'Students' as const },
  { key: 'behaviour', label: 'Behaviour with members', filledBy: 'Students' as const },
]

export const reviews: PerformanceReview[] = staff.map((m, i) => ({
  staffId: m.id,
  month: 'November 2026',
  factors: reviewFactors.map((f, j) => ({ ...f, score: Math.max(40, Math.min(100, m.score + ((i + j * 3) % 7) - 3)) })),
  comments: [
    'Explains every exercise clearly and checks form.',
    'Always on time for the morning batch.',
    'Could give more personal attention in crowded hours.',
  ].slice(0, 2 + (i % 2)),
}))

// Deterministic month grid of attendance for a person (P = present, A = absent, L = late, - = Sunday holiday, '' = not yet)
export function monthGrid(personId: string, ym = '2026-12'): string[] {
  const [y, m] = ym.split('-').map(Number)
  const days = new Date(y, m, 0).getDate()
  const seed = personId.split('').reduce((a, c) => a + c.charCodeAt(0), 0) + m
  return Array.from({ length: days }, (_, d) => {
    if (new Date(y, m - 1, d + 1).getDay() === 0) return '-'
    if (`${ym}-${String(d + 1).padStart(2, '0')}` > '2026-12-15') return ''
    const v = (seed * (d + 3)) % 11
    return v < 7 ? 'P' : v < 9 ? 'L' : 'A'
  })
}
