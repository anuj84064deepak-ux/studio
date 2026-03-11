"use client"

import { Semester, Course, ECE_1ST_SEM_TEMPLATE } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, GraduationCap, Calculator, Sparkles } from "lucide-react";
import { CourseRow } from "./CourseRow";
import { calculateSemesterGPA, gradePoint100, gradePoint50 } from "@/lib/gpa-utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface SemesterCardProps {
  semester: Semester;
  onAddCourse: (course: Omit<Course, 'id'>) => void;
  onDeleteCourse: (courseId: string) => void;
  onDeleteSemester: () => void;
}

export function SemesterCard({ semester, onAddCourse, onDeleteCourse, onDeleteSemester }: SemesterCardProps) {
  const gpa = calculateSemesterGPA(semester.courses);
  const [open, setOpen] = useState(false);
  const [newCourse, setNewCourse] = useState({ name: '', creditHours: 3, grade: '10' });
  const [marksInput, setMarksInput] = useState({ marks: '', maxMarks: '100' });

  const handleAdd = () => {
    if (!newCourse.name) return;
    onAddCourse(newCourse);
    resetForm();
  };

  const handleAddFromMarks = () => {
    if (!newCourse.name || !marksInput.marks) return;
    const marks = parseInt(marksInput.marks);
    const max = parseInt(marksInput.maxMarks);
    let point = 0;
    
    // Apply exact Java logic
    if (max === 100) point = gradePoint100(marks);
    else if (max === 50) point = gradePoint50(marks);
    else point = Math.round((marks / max) * 10);

    onAddCourse({
      name: newCourse.name,
      creditHours: newCourse.creditHours,
      grade: point.toString(),
      marks: marks,
      maxMarks: max
    });
    resetForm();
  };

  const resetForm = () => {
    setNewCourse({ name: '', creditHours: 3, grade: '10' });
    setMarksInput({ marks: '', maxMarks: '100' });
    setOpen(false);
  };

  const applyPreset = (subject: typeof ECE_1ST_SEM_TEMPLATE[0]) => {
    setNewCourse({
      name: subject.name,
      creditHours: subject.credits,
      grade: '10'
    });
    setMarksInput(prev => ({ ...prev, maxMarks: subject.maxMarks.toString() }));
  };

  return (
    <Card className="border-slate-200 overflow-hidden group/card shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 space-y-0 py-4">
        <div className="flex flex-col gap-0.5">
          <CardTitle className="text-lg font-headline text-slate-800">{semester.name}</CardTitle>
          <div className="flex items-center gap-2 text-xs font-semibold text-primary">
            <GraduationCap className="h-3 w-3" />
            <span>GPA: {gpa.toFixed(2)}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="h-8 gap-1 border-primary/20 text-primary hover:bg-primary/5">
                <Plus className="h-3.5 w-3.5" />
                Add Marks
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Enter Subject Marks</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>Quick Select (ECE Subjects)</Label>
                  <Select onValueChange={(val) => applyPreset(JSON.parse(val))}>
                    <SelectTrigger className="bg-primary/5 border-primary/20">
                      <SelectValue placeholder="Choose a subject..." />
                    </SelectTrigger>
                    <SelectContent>
                      {ECE_1ST_SEM_TEMPLATE.map((s, i) => (
                        <SelectItem key={i} value={JSON.stringify(s)}>
                          {s.name} ({s.credits} Credits)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="name">Course Name</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. Engineering Maths B" 
                    value={newCourse.name}
                    onChange={(e) => setNewCourse(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="credits">Credit Hours</Label>
                    <Input 
                      id="credits" 
                      type="number" 
                      min="1"
                      value={newCourse.creditHours}
                      onChange={(e) => setNewCourse(prev => ({ ...prev, creditHours: parseInt(e.target.value) || 0 }))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Max Marks</Label>
                    <Select 
                      value={marksInput.maxMarks}
                      onValueChange={(v) => setMarksInput(prev => ({ ...prev, maxMarks: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="100">100 Marks</SelectItem>
                        <SelectItem value="50">50 Marks</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Tabs defaultValue="marks" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="marks">By Marks</TabsTrigger>
                    <TabsTrigger value="grade">By Grade Point</TabsTrigger>
                  </TabsList>
                  <TabsContent value="marks" className="pt-4 space-y-4">
                    <div className="grid gap-2">
                      <Label className="text-primary font-bold">Marks Obtained (out of {marksInput.maxMarks})</Label>
                      <Input 
                        type="number" 
                        placeholder="Enter marks"
                        className="text-lg font-bold"
                        value={marksInput.marks}
                        onChange={(e) => setMarksInput(prev => ({ ...prev, marks: e.target.value }))}
                        autoFocus
                      />
                    </div>
                    <Button onClick={handleAddFromMarks} className="w-full gap-2 shadow-lg shadow-primary/10">
                      <Calculator className="h-4 w-4" />
                      Calculate & Add Course
                    </Button>
                  </TabsContent>
                  <TabsContent value="grade" className="pt-4 space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor="grade">Select Grade Point (0-10)</Label>
                      <Select 
                        value={newCourse.grade}
                        onValueChange={(v) => setNewCourse(prev => ({ ...prev, grade: v }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {['10', '9', '8', '7', '6', '5', '4', '3', '2', '1', '0'].map(g => (
                            <SelectItem key={g} value={g}>{g}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={handleAdd} variant="secondary" className="w-full">Add Directly</Button>
                  </TabsContent>
                </Tabs>
              </div>
            </DialogContent>
          </Dialog>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-slate-400 hover:text-destructive opacity-0 group-hover/card:opacity-100 transition-opacity"
            onClick={onDeleteSemester}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-4 px-4 pb-4">
        <div className="space-y-2">
          {semester.courses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-400 border-2 border-dashed border-slate-100 rounded-lg">
              <Sparkles className="h-8 w-8 mb-2 opacity-20" />
              <p className="text-sm font-medium">Ready to calculate your CGPA?</p>
              <p className="text-xs">Enter your marks for each subject</p>
            </div>
          ) : (
            semester.courses.map(course => (
              <CourseRow 
                key={course.id} 
                course={course} 
                onDelete={() => onDeleteCourse(course.id)} 
              />
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
