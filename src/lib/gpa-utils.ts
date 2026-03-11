import { Course, Semester, DEFAULT_GRADING_SCALE } from './types';

export function gradePoint100(marks: number): number {
  if (marks >= 91 && marks <= 100) return 10;
  else if (marks >= 81 && marks <= 90) return 9;
  else if (marks >= 71 && marks <= 80) return 8;
  else if (marks >= 61 && marks <= 70) return 7;
  else if (marks >= 51 && marks <= 60) return 6;
  else if (marks >= 41 && marks <= 50) return 5;
  else if (marks >= 31 && marks <= 40) return 4;
  else if (marks >= 21 && marks <= 30) return 3;
  else if (marks >= 11 && marks <= 20) return 2;
  else if (marks >= 1 && marks <= 10) return 1;
  else return 0;
}

export function gradePoint50(marks: number): number {
  if (marks >= 46 && marks <= 50) return 10;
  else if (marks >= 41 && marks <= 45) return 9;
  else if (marks >= 36 && marks <= 40) return 8;
  else if (marks >= 31 && marks <= 35) return 7;
  else if (marks >= 26 && marks <= 30) return 6;
  else if (marks >= 21 && marks <= 25) return 5;
  else if (marks >= 16 && marks <= 20) return 4;
  else if (marks >= 11 && marks <= 15) return 3;
  else if (marks >= 6 && marks <= 10) return 2;
  else if (marks >= 0 && marks <= 5) return 1;
  else return 0;
}

export function calculateSemesterGPA(courses: Course[], gradingScale = DEFAULT_GRADING_SCALE): number {
  if (courses.length === 0) return 0;
  
  let totalGradePoints = 0;
  let totalCreditHours = 0;

  courses.forEach(course => {
    // If the grade is numeric string (like '10'), it directly uses that value if scale is configured.
    // The current logic supports both letter grades and numeric point strings.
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
