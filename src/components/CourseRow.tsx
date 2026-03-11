"use client"

import { Course } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface CourseRowProps {
  course: Course;
  onDelete: () => void;
}

export function CourseRow({ course, onDelete }: CourseRowProps) {
  const getGradeColor = (grade: string) => {
    const g = grade.toUpperCase();
    if (g === '10' || g.startsWith('A')) return 'bg-green-100 text-green-700 border-green-200';
    if (g === '9' || g === '8' || g.startsWith('B')) return 'bg-blue-100 text-blue-700 border-blue-200';
    if (g === '7' || g === '6' || g.startsWith('C')) return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    return 'bg-red-100 text-red-700 border-red-200';
  };

  return (
    <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-100 group hover:shadow-sm transition-all duration-200">
      <div className="flex items-center gap-4">
        <div className="flex flex-col">
          <span className="font-medium text-slate-800">{course.name}</span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">
              {course.creditHours} Credits
            </span>
            {course.marks !== undefined && (
              <>
                <span className="text-slate-300">•</span>
                <span className="text-xs text-primary font-bold">
                  Marks: {course.marks}/{course.maxMarks || 100}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right flex flex-col items-end">
          <Badge variant="outline" className={getGradeColor(course.grade)}>
            GP: {course.grade}
          </Badge>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onDelete}
          className="h-8 w-8 text-slate-400 hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
