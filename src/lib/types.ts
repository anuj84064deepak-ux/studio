export interface Course {
  id: string;
  name: string;
  creditHours: number;
  grade: string; // The numeric grade point calculated from marks
  marks?: number; // Raw marks obtained
  maxMarks?: number; // Max possible marks (100 or 50)
}

export interface Semester {
  id: string;
  name: string;
  courses: Course[];
}

export interface AcademicData {
  semesters: Semester[];
  gradingScale: Record<string, number>;
}

export const DEFAULT_GRADING_SCALE: Record<string, number> = {
  // Numeric scale support for ECE logic (0-10)
  '10': 10.0,
  '9': 9.0,
  '8': 8.0,
  '7': 7.0,
  '6': 6.0,
  '5': 5.0,
  '4': 4.0,
  '3': 3.0,
  '2': 2.0,
  '1': 1.0,
  '0': 0.0,
  // Fallback letter grades
  'A+': 4.0,
  'A': 4.0,
  'A-': 3.7,
  'B+': 3.3,
  'B': 3.0,
  'B-': 2.7,
  'C+': 2.3,
  'C': 2.0,
  'C-': 1.7,
  'D+': 1.3,
  'D': 1.0,
  'F': 0.0,
};

// Subjects exactly as per the Java code provided
export const ECE_1ST_SEM_TEMPLATE = [
  { name: 'Engineering Maths B', credits: 4, maxMarks: 100 },
  { name: 'Engineering Physics', credits: 4, maxMarks: 100 },
  { name: 'IECE', credits: 3, maxMarks: 100 },
  { name: 'IIT', credits: 3, maxMarks: 100 },
  { name: 'English for Communication', credits: 3, maxMarks: 100 },
  { name: 'Engineering Graphics', credits: 3, maxMarks: 50 },
  { name: 'Engineering Physics Lab', credits: 1, maxMarks: 50 },
  { name: 'HVE', credits: 1, maxMarks: 50 },
  { name: 'NSS', credits: 1, maxMarks: 50 },
];
