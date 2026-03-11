"use client"

import { useState } from "react";
import { AcademicData, Course } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Loader2, Plus, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import { aiGradeGoalSetter, AiGradeGoalSetterOutput } from "@/ai/flows/ai-grade-goal-setter-flow";

interface GoalSetterProps {
  currentData: AcademicData;
}

export function GoalSetter({ currentData }: GoalSetterProps) {
  const [targetGPA, setTargetGPA] = useState<string>("3.5");
  const [futureCourses, setFutureCourses] = useState<Array<{ name: string, credits: number }>>([
    { name: 'Future Course 1', credits: 3 }
  ]);
  const [result, setResult] = useState<AiGradeGoalSetterOutput | null>(null);
  const [loading, setLoading] = useState(false);

  const addFutureCourse = () => {
    setFutureCourses([...futureCourses, { name: `Future Course ${futureCourses.length + 1}`, credits: 3 }]);
  };

  const removeFutureCourse = (index: number) => {
    setFutureCourses(futureCourses.filter((_, i) => i !== index));
  };

  const updateFutureCourse = (index: number, key: 'name' | 'credits', value: string | number) => {
    const next = [...futureCourses];
    next[index] = { ...next[index], [key]: value };
    setFutureCourses(next);
  };

  const handleCalculate = async () => {
    setLoading(true);
    try {
      const currentCourses = currentData.semesters.flatMap(s => s.courses).map(c => ({
        courseName: c.name,
        creditHours: c.creditHours,
        grade: c.grade
      }));

      const future = futureCourses.map(f => ({
        courseName: f.name,
        creditHours: f.credits
      }));

      const output = await aiGradeGoalSetter({
        currentCourses,
        futureCourses: future,
        targetCGPA: parseFloat(targetGPA),
      });

      setResult(output);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-primary/20 shadow-md">
      <CardHeader className="bg-primary/5 border-b border-primary/10">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="text-xl flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              AI Grade Goal Setter
            </CardTitle>
            <CardDescription>
              Predict exactly what grades you need in future semesters to reach your target.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        <div className="grid gap-2">
          <Label htmlFor="target">Target Cumulative GPA</Label>
          <Input 
            id="target" 
            type="number" 
            step="0.01" 
            max="4.0" 
            min="0"
            value={targetGPA}
            onChange={(e) => setTargetGPA(e.target.value)}
            className="w-32"
          />
        </div>

        <div className="space-y-3">
          <Label>Planned Future Courses</Label>
          {futureCourses.map((course, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <Input 
                placeholder="Course Name" 
                value={course.name}
                onChange={(e) => updateFutureCourse(idx, 'name', e.target.value)}
                className="flex-1"
              />
              <Input 
                type="number" 
                placeholder="Credits" 
                className="w-20"
                value={course.credits}
                onChange={(e) => updateFutureCourse(idx, 'credits', parseInt(e.target.value) || 0)}
              />
              <Button variant="ghost" size="icon" onClick={() => removeFutureCourse(idx)}>
                <Trash2 className="h-4 w-4 text-slate-400" />
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={addFutureCourse} className="gap-1 border-dashed">
            <Plus className="h-3.5 w-3.5" />
            Add Planned Course
          </Button>
        </div>

        <Button 
          className="w-full gap-2 font-semibold shadow-lg shadow-primary/20" 
          onClick={handleCalculate}
          disabled={loading || futureCourses.length === 0}
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Generate Recommendation
        </Button>

        {result && (
          <div className={`p-4 rounded-xl border animate-in fade-in slide-in-from-top-2 duration-500 ${result.achievable ? 'bg-green-50/50 border-green-100' : 'bg-red-50/50 border-red-100'}`}>
            <div className="flex gap-3 items-start mb-4">
              {result.achievable ? (
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-1 flex-shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-600 mt-1 flex-shrink-0" />
              )}
              <p className="text-sm text-slate-700 leading-relaxed font-medium">
                {result.message}
              </p>
            </div>
            
            {result.achievable && (
              <div className="space-y-2 mt-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Required Grades:</p>
                <div className="grid gap-2">
                  {result.recommendedGrades.map((rec, i) => (
                    <div key={i} className="flex justify-between items-center bg-white p-3 rounded-lg border border-slate-100">
                      <span className="text-sm font-medium text-slate-700">{rec.courseName}</span>
                      <span className="text-sm font-bold text-primary">{rec.requiredGrade}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}