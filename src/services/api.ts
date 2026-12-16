// Service layer. Screens only talk to this file, never to the sample data directly.
// To make the app real later, replace each function body with a call to the backend
// (for example `fetch('/api/students')`) and keep the same return types.
import * as db from '../data/mock'
import type { Course, Staff, Student } from '../data/types'

export const api = {
  today: () => db.TODAY,
  students: () => db.students,
  student: (id: string) => db.students.find(s => s.id === id),
  staff: () => db.staff,
  staffMember: (id: string) => db.staff.find(s => s.id === id),
  tutors: () => db.staff.filter(s => s.role === 'Tutor'),
  courses: () => db.courses,
  course: (id: string) => db.courses.find(c => c.id === id),
  attendanceToday: () => db.attendanceToday,
  attendanceMonth: (personId: string, ym = '2026-12') => db.monthGrid(personId, ym),
  expenses: () => db.expenses,
  payments: () => db.payments,
  finance: () => db.finance,
  reviews: () => db.reviews,
  review: (staffId: string) => db.reviews.find(r => r.staffId === staffId),
  reviewFactors: () => db.reviewFactors,
  personName: (id: string) =>
    db.students.find(s => s.id === id)?.name ?? db.staff.find(s => s.id === id)?.name ?? id,
}

export type { Course, Staff, Student }

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
