"use client"

import { useState, useEffect } from 'react';
import { AcademicData, Semester, Course, DEFAULT_GRADING_SCALE, ECE_1ST_SEM_TEMPLATE } from '@/lib/types';
import { gradePoint100, gradePoint50 } from '@/lib/gpa-utils';

const STORAGE_KEY = 'gradeflow_academic_data';

export function useAcademicData() {
  const [data, setData] = useState<AcademicData>({
    semesters: [
      { id: '1', name: 'Semester 1', courses: [] }
    ],
    gradingScale: DEFAULT_GRADING_SCALE
  });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse academic data", e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [data, isLoaded]);

  const addSemester = () => {
    const newId = (data.semesters.length + 1).toString();
    setData(prev => ({
      ...prev,
      semesters: [...prev.semesters, { id: newId, name: `Semester ${newId}`, courses: [] }]
    }));
  };

  const loadECETemplate = () => {
    const eceSemester: Semester = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'ECE 1st Semester',
      courses: ECE_1ST_SEM_TEMPLATE.map(t => ({
        id: Math.random().toString(36).substr(2, 9),
        name: t.name,
        creditHours: t.credits,
        grade: '10', // Default to 10 points
      }))
    };

    setData(prev => ({
      ...prev,
      semesters: [eceSemester, ...prev.semesters]
    }));
  };

  const removeSemester = (id: string) => {
    setData(prev => ({
      ...prev,
      semesters: prev.semesters.filter(s => s.id !== id)
    }));
  };

  const addCourse = (semesterId: string, course: Omit<Course, 'id'>) => {
    const newCourse = { ...course, id: Math.random().toString(36).substr(2, 9) };
    setData(prev => ({
      ...prev,
      semesters: prev.semesters.map(s => 
        s.id === semesterId ? { ...s, courses: [...s.courses, newCourse] } : s
      )
    }));
  };

  const removeCourse = (semesterId: string, courseId: string) => {
    setData(prev => ({
      ...prev,
      semesters: prev.semesters.map(s => 
        s.id === semesterId ? { ...s, courses: s.courses.filter(c => c.id !== courseId) } : s
      )
    }));
  };

  const updateCourse = (semesterId: string, updatedCourse: Course) => {
    setData(prev => ({
      ...prev,
      semesters: prev.semesters.map(s => 
        s.id === semesterId ? { ...s, courses: s.courses.map(c => c.id === updatedCourse.id ? updatedCourse : c) } : s
      )
    }));
  };

  return {
    data,
    addSemester,
    loadECETemplate,
    removeSemester,
    addCourse,
    removeCourse,
    updateCourse,
    isLoaded
  };
}
