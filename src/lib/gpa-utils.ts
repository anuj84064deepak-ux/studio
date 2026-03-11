import { Course, Semester, DEFAULT_GRADING_SCALE } from './types';

export function calculateSemesterGPA(courses: Course[], gradingScale = DEFAULT_GRADING_SCALE): number {
  if (courses.length === 0) return 0;
  
  let totalGradePoints = 0;
  let totalCreditHours = 0;

  courses.forEach(course => {
    const points = gradingScale[course.grade.toUpperCase()] ?? 0;
    totalGradePoints += points * course.creditHours;
    totalCreditHours += course.creditHours;
  });

  return totalCreditHours > 0 ? totalGradePoints / totalCreditHours : 0;
}

export function calculateCGPA(semesters: Semester[], gradingScale = DEFAULT_GRADING_SCALE): number {
  const allCourses = semesters.flatMap(s => s.courses);
  return calculateSemesterGPA(allCourses, gradingScale);
}

export function getTotalCredits(semesters: Semester[]): number {
  return semesters.flatMap(s => s.courses).reduce((acc, c) => acc + c.creditHours, 0);
}