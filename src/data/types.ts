// Domain models shared by every screen. A future backend should return these same shapes.

export type Role = 'admin' | 'receptionist' | 'tutor'

export type MemberStatus = 'active' | 'inactive' | 'due'

export interface Course {
  id: string
  name: string
  coachId: string
  feeMonthly: number // INR
  durationMonths: number
  timings: string
  color: string
}

export interface Student {
  id: string
  name: string
  email: string
  phone: string
  address: string
  age: number
  courseId: string
  joinedOn: string // ISO date
  expiresOn: string // ISO date
  status: MemberStatus
  fingerprint: boolean
  feesDue: number
  lastVisit: string
}

export interface Staff {
  id: string
  name: string
  role: 'Tutor' | 'Receptionist' | 'Manager'
  phone: string
  email: string
  salary: number // INR per month
  experienceYears: number
  skills: string[]
  fingerprint: boolean
  score: number // 0-100, monthly performance
  joinedOn: string
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'manual'

export interface AttendanceEntry {
  personId: string
  kind: 'student' | 'staff'
  checkIn?: string // HH:mm
  checkOut?: string
  status: AttendanceStatus
  source: 'fingerprint' | 'manual'
}

export interface Expense {
  id: string
  date: string
  time: string
  category: 'Equipment' | 'Utilities' | 'Supplies' | 'Maintenance' | 'Refreshments' | 'Other'
  description: string
  amount: number
  addedBy: string
}

export interface Payment {
  id: string
  personId: string
  kind: 'fee' | 'salary'
  amount: number
  date: string
  mode: 'Cash' | 'UPI' | 'Card' | 'Bank transfer'
  note: string
}

export interface ReviewFactor {
  key: string
  label: string
  score: number // 0-100
  filledBy: 'Receptionist' | 'Students' | 'System'
}

export interface PerformanceReview {
  staffId: string
  month: string
  factors: ReviewFactor[]
  comments: string[]
}

export interface MonthlyFinance {
  month: string
  fees: number
  expenses: number
}
