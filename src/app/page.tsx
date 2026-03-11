"use client"

import { useAcademicData } from "@/hooks/use-academic-data";
import { calculateCGPA, getTotalCredits } from "@/lib/gpa-utils";
import { SemesterCard } from "@/components/SemesterCard";
import { GoalSetter } from "@/components/GoalSetter";
import { Button } from "@/components/ui/button";
import { Plus, GraduationCap, BarChart3, BookOpen, Layers, Zap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data, addSemester, loadECETemplate, removeSemester, addCourse, removeCourse, isLoaded } = useAcademicData();

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background p-8 space-y-8">
        <Skeleton className="h-12 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="h-[400px]" />
          <Skeleton className="h-[400px]" />
        </div>
      </div>
    );
  }

  const cgpa = calculateCGPA(data.semesters);
  const totalCredits = getTotalCredits(data.semesters);

  return (
    <div className="min-h-screen gradient-bg">
      <header className="border-b bg-white/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary p-1.5 rounded-lg shadow-lg shadow-primary/20">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold font-headline tracking-tight text-primary">GradeFlow</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              onClick={loadECETemplate}
              className="hidden md:flex gap-2 border-accent/20 text-accent-foreground hover:bg-accent/5"
            >
              <Zap className="h-4 w-4 text-accent" />
              ECE 1st Sem Template
            </Button>
            <Button onClick={addSemester} className="shadow-lg shadow-primary/10">
              <Plus className="h-4 w-4 mr-2" />
              New Semester
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="glass-card rounded-2xl p-6 border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-primary/5 rounded-lg">
                    <BarChart3 className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Calculated</span>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-500">Cumulative GPA / CGPA</p>
                  <h2 className="text-4xl font-bold font-headline text-slate-900">{cgpa.toFixed(2)}</h2>
                </div>
                <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-accent transition-all duration-1000 ease-out" 
                    style={{ width: `${(cgpa / 10) * 100}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-400 font-medium">Progress relative to 10.0 scale</p>
              </div>

              <div className="glass-card rounded-2xl p-6 border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-accent/10 rounded-lg">
                    <BookOpen className="h-5 w-5 text-accent-foreground" />
                  </div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Academic</span>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-500">Total Credits Earned</p>
                  <h2 className="text-4xl font-bold font-headline text-slate-900">{totalCredits}</h2>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold font-headline text-slate-800">Your Academic History</h3>
                <div className="flex gap-2">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={loadECETemplate}
                    className="md:hidden flex gap-2 text-primary"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    Load ECE Template
                  </Button>
                  <p className="hidden sm:block text-sm text-slate-500">Manage your courses by semester</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.semesters.map(semester => (
                  <SemesterCard 
                    key={semester.id}
                    semester={semester}
                    onAddCourse={(course) => addCourse(semester.id, course)}
                    onDeleteCourse={(courseId) => removeCourse(semester.id, courseId)}
                    onDeleteSemester={() => removeSemester(semester.id)}
                  />
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-8">
            <div className="sticky top-24">
              <GoalSetter currentData={data} />
              
              <div className="mt-8 p-6 bg-slate-900 rounded-2xl text-white shadow-xl shadow-slate-200">
                <h4 className="font-bold text-lg mb-2">Study Tip</h4>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Consistent study habits are more effective than cramming. Aim for high grades in high-credit courses as they impact your GPA the most.
                </p>
              </div>
            </div>
          </aside>

        </div>
      </main>

      <footer className="mt-12 py-8 border-t bg-white/50 backdrop-blur-sm text-center">
        <p className="text-slate-400 text-sm">
          GradeFlow &copy; {new Date().getFullYear()} — Academic Planning Simplified
        </p>
      </footer>
    </div>
  );
}
