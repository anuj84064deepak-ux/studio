"use client"

import { useState } from "react"
import { ECE_1ST_SEM_TEMPLATE } from "@/lib/types"
import { gradePoint100, gradePoint50 } from "@/lib/gpa-utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { GraduationCap, ArrowRight, ArrowLeft, RefreshCw, CheckCircle2, User, BookOpen } from "lucide-react"

interface ECEWizardProps {
  onComplete: (name: string, results: any[]) => void
  onCancel: () => void
}

export function ECEWizard({ onComplete, onCancel }: ECEWizardProps) {
  const [step, setStep] = useState(0) // 0: Name, 1-9: Subjects, 10: Result
  const [name, setName] = useState("")
  const [marks, setMarks] = useState<Record<number, string>>({})
  
  const totalSteps = ECE_1ST_SEM_TEMPLATE.length + 1
  const currentSubject = step > 0 && step <= ECE_1ST_SEM_TEMPLATE.length ? ECE_1ST_SEM_TEMPLATE[step - 1] : null

  const handleNext = () => {
    if (step === 0 && !name.trim()) return
    if (currentSubject && (marks[step] === undefined || marks[step] === "")) return
    setStep(step + 1)
  }

  const handleBack = () => {
    setStep(step - 1)
  }

  const calculateResults = () => {
    let totalPoints = 0
    const results = ECE_1ST_SEM_TEMPLATE.map((subject, index) => {
      const mark = parseInt(marks[index + 1]) || 0
      const gp = subject.maxMarks === 100 ? gradePoint100(mark) : gradePoint50(mark)
      totalPoints += gp * subject.credits
      return { ...subject, mark, gp }
    })
    const totalCredits = 23
    const cgpa = totalPoints / totalCredits
    return { results, cgpa }
  }

  if (step > ECE_1ST_SEM_TEMPLATE.length) {
    const { cgpa, results } = calculateResults()
    return (
      <Card className="max-w-2xl mx-auto border-primary/20 shadow-2xl animate-in zoom-in-95 duration-500">
        <CardHeader className="bg-primary text-primary-foreground rounded-t-lg text-center py-8">
          <div className="mx-auto bg-white/20 p-3 rounded-full w-fit mb-4">
            <CheckCircle2 className="h-10 w-10 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-white">Congratulations {name}!</CardTitle>
          <CardDescription className="text-primary-foreground/80 text-lg">
            Your First Semester Results are in
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-8 space-y-6">
          <div className="text-center space-y-2">
            <p className="text-slate-500 font-medium uppercase tracking-widest text-sm">Calculated CGPA</p>
            <h2 className="text-6xl font-black text-primary font-headline tracking-tighter">
              {cgpa.toFixed(2)}
            </h2>
          </div>
          
          <div className="border rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-widest">
                <tr>
                  <th className="px-4 py-3 text-left">Subject</th>
                  <th className="px-4 py-3 text-center">Marks</th>
                  <th className="px-4 py-3 text-right">Grade Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map((r, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-700">{r.name}</td>
                    <td className="px-4 py-3 text-center text-slate-500">{r.mark}/{r.maxMarks}</td>
                    <td className="px-4 py-3 text-right font-bold text-primary">{r.gp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="bg-primary/5 p-4 rounded-lg border border-primary/10 text-center">
            <p className="text-primary/80 italic font-medium">"Thank you for using the CGPA Calculator!"</p>
          </div>
        </CardContent>
        <CardFooter className="flex gap-3 pt-0">
          <Button variant="outline" className="flex-1 gap-2" onClick={() => { setStep(0); setMarks({}); setName(""); }}>
            <RefreshCw className="h-4 w-4" /> Start Again
          </Button>
          <Button className="flex-1 gap-2 shadow-lg shadow-primary/20" onClick={() => onComplete(name, results)}>
            Save to History <ArrowRight className="h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    )
  }

  return (
    <Card className="max-w-lg mx-auto border-primary/20 shadow-xl overflow-hidden">
      <div className="bg-primary/5 px-6 pt-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-primary">
            <GraduationCap className="h-6 w-6" />
            <h2 className="font-bold tracking-tight">ECE 1st Sem Calculator</h2>
          </div>
          <span className="text-xs font-bold text-primary/60">Step {step} of {totalSteps}</span>
        </div>
        <Progress value={(step / totalSteps) * 100} className="h-1.5" />
      </div>

      <CardContent className="pt-8 pb-10 px-8">
        {step === 0 ? (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            <div className="space-y-2 text-center mb-8">
              <h3 className="text-2xl font-bold text-slate-900">Welcome Student!</h3>
              <p className="text-slate-500">Let's calculate your first semester CGPA.</p>
              <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-lg text-xs text-amber-700 flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                <span>Note: This calculator is strictly for ECE First Semester.</span>
              </div>
            </div>
            <div className="space-y-3">
              <Label htmlFor="name" className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                What is your good name?
              </Label>
              <Input
                id="name"
                placeholder="Enter your name here..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                className="text-lg h-12 border-slate-200 focus:border-primary focus:ring-primary shadow-sm"
                onKeyDown={(e) => e.key === 'Enter' && handleNext()}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300" key={step}>
            <div className="space-y-1">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">Subject {step} of {ECE_1ST_SEM_TEMPLATE.length}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{currentSubject?.credits} Credits</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 leading-tight">
                {currentSubject?.name}
              </h3>
              <p className="text-sm text-slate-500">
                Please enter your marks (out of {currentSubject?.maxMarks})
              </p>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-bold text-slate-700">
                Marks Obtained:
              </Label>
              <Input
                type="number"
                placeholder={`0-${currentSubject?.maxMarks}`}
                value={marks[step] || ""}
                onChange={(e) => setMarks({ ...marks, [step]: e.target.value })}
                autoFocus
                className="text-3xl h-16 font-bold border-slate-200 focus:border-primary focus:ring-primary text-primary shadow-inner"
                max={currentSubject?.maxMarks}
                min={0}
                onKeyDown={(e) => e.key === 'Enter' && handleNext()}
              />
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="bg-slate-50 border-t flex justify-between p-4 px-8">
        <Button variant="ghost" onClick={step === 0 ? onCancel : handleBack} className="text-slate-500">
          {step === 0 ? "Cancel" : <><ArrowLeft className="h-4 w-4 mr-2" /> Back</>}
        </Button>
        <Button onClick={handleNext} disabled={step === 0 ? !name.trim() : (marks[step] === undefined || marks[step] === "")} className="px-8 shadow-lg shadow-primary/20">
          {step === ECE_1ST_SEM_TEMPLATE.length ? "Calculate Result" : <>Next <ArrowRight className="h-4 w-4 ml-2" /></>}
        </Button>
      </CardFooter>
    </Card>
  )
}
