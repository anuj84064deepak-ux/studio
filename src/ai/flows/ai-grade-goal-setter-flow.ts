'use server';
/**
 * @fileOverview An AI agent that helps students set grade goals.
 *
 * - aiGradeGoalSetter - A function that calculates and recommends grades needed in future courses to achieve a target CGPA.
 * - AiGradeGoalSetterInput - The input type for the aiGradeGoalSetter function.
 * - AiGradeGoalSetterOutput - The return type for the aiGradeGoalSetter function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiGradeGoalSetterInputSchema = z.object({
  currentCourses: z.array(
    z.object({
      courseName: z.string().describe('The name of the completed course.'),
      creditHours: z.number().int().positive().describe('The credit hours for the completed course.'),
      grade: z.string().describe('The letter grade earned in the completed course (e.g., "A", "B+", "C", "P", "F").'),
    })
  ).describe('A list of courses already completed with their grades and credit hours.'),
  futureCourses: z.array(
    z.object({
      courseName: z.string().describe('The name of the future course.'),
      creditHours: z.number().int().positive().describe('The credit hours for the future course.'),
    })
  ).describe('A list of future courses with their credit hours for which grades need to be recommended.'),
  targetCGPA: z.number().min(0).max(4.0).describe('The desired cumulative GPA (CGPA) the student aims to achieve (on a 4.0 scale).'),
  gradingScale: z.record(z.string(), z.number().min(0)).optional().describe('An optional mapping of letter grades to numeric grade points (e.g., {"A": 4.0, "B+": 3.3}). If not provided, a default 4.0 scale will be used.'),
});
export type AiGradeGoalSetterInput = z.infer<typeof AiGradeGoalSetterInputSchema>;

const AiGradeGoalSetterOutputSchema = z.object({
  achievable: z.boolean().describe('Indicates whether the target CGPA is realistically achievable with the given future courses.'),
  recommendedGrades: z.array(
    z.object({
      courseName: z.string().describe('The name of the future course.'),
      creditHours: z.number().int().positive().describe('The credit hours for the future course.'),
      requiredGrade: z.string().describe('The recommended letter grade needed in this future course to achieve the target CGPA.'),
    })
  ).describe('A list of recommended grades for each future course.'),
  message: z.string().describe('A summary message explaining the recommendations and whether the goal is achievable.'),
  currentCGPA: z.number().describe('The student\'s current cumulative GPA based on completed courses.'),
});
export type AiGradeGoalSetterOutput = z.infer<typeof AiGradeGoalSetterOutputSchema>;

// Default grading scale if not provided by the user
const defaultGradingScale: Record<string, number> = {
  'A+': 4.0, 'A': 4.0, 'A-': 3.7,
  'B+': 3.3, 'B': 3.0, 'B-': 2.7,
  'C+': 2.3, 'C': 2.0, 'C-': 1.7,
  'D+': 1.3, 'D': 1.0,
  'F': 0.0,
  'P': 0.0, // Pass - often doesn't affect GPA
  'NP': 0.0, // No Pass
  'W': 0.0, // Withdraw
};

// Helper function to calculate GPA from courses and a grading scale
function calculateGPA(
  courses: Array<{ creditHours: number; grade: string }>,
  gradingScale: Record<string, number>
): { totalCreditHours: number; totalGradePoints: number; gpa: number } {
  let totalCreditHours = 0;
  let totalGradePoints = 0;

  for (const course of courses) {
    // Normalize grade string to handle potential whitespace or casing issues
    const normalizedGrade = course.grade.trim().toUpperCase();
    const gradePoint = gradingScale[normalizedGrade];
    
    // Only include grades that have a defined point value and are not typically 'P', 'NP', 'W' which usually don't count towards GPA
    if (gradePoint !== undefined && normalizedGrade !== 'P' && normalizedGrade !== 'NP' && normalizedGrade !== 'W') {
      totalCreditHours += course.creditHours;
      totalGradePoints += gradePoint * course.creditHours;
    }
  }

  const gpa = totalCreditHours > 0 ? totalGradePoints / totalCreditHours : 0;
  return { totalCreditHours, totalGradePoints, gpa };
}

export async function aiGradeGoalSetter(input: AiGradeGoalSetterInput): Promise<AiGradeGoalSetterOutput> {
  return aiGradeGoalSetterFlow(input);
}

// Internal prompt schema to pass pre-calculated values to the LLM
const AiGradeGoalSetterPromptInputSchema = z.object({
  currentCourses: z.array(
    z.object({
      courseName: z.string(),
      creditHours: z.number(),
      grade: z.string(),
    })
  ),
  futureCourses: z.array(
    z.object({
      courseName: z.string(),
      creditHours: z.number(),
    })
  ),
  targetCGPA: z.number(),
  gradingScale: z.record(z.string(), z.number()),
  currentCGPA: z.number(),
  futureAvgGradePointNeeded: z.number(), // Calculated average grade points needed per credit hour in future courses
  achievableStatus: z.boolean(), // Pre-calculated achievable status
  initialMessage: z.string(), // Initial message from flow before LLM refinement
});
type AiGradeGoalSetterPromptInput = z.infer<typeof AiGradeGoalSetterPromptInputSchema>;


const prompt = ai.definePrompt<AiGradeGoalSetterPromptInput, AiGradeGoalSetterOutput>({
  name: 'aiGradeGoalSetterPrompt',
  input: {schema: AiGradeGoalSetterPromptInputSchema},
  output: {schema: AiGradeGoalSetterOutputSchema},
  prompt: `You are an AI assistant specialized in academic planning and GPA calculation.
Your task is to recommend grades for future courses to help a student achieve a target Cumulative GPA (CGPA).

Here is the student's academic context:
- Current CGPA: {{{currentCGPA}}}
- Target CGPA: {{{targetCGPA}}}
- Future Courses: {{{JSON.stringify futureCourses}}}
- Grading Scale (Grade: Point Value): {{{JSON.stringify gradingScale}}}

Based on calculations, the student needs an average of {{{futureAvgGradePointNeeded}}} grade points per credit hour across all future courses to achieve the target CGPA.
The target is {{#if achievableStatus}} achievable {{else}} not achievable {{/if}}.

Your initial assessment is: "{{{initialMessage}}}"

Given this information, perform the following:
1. Re-evaluate if the target CGPA is truly achievable, considering the required average grade points and the provided grading scale.
   - If 'futureAvgGradePointNeeded' is greater than the highest grade point in the 'gradingScale', it's not achievable.
   - If 'futureAvgGradePointNeeded' is less than the lowest grade point (e.g. 0.0 for 'F'), it implies the current CGPA is high enough or exceeds the target. The target is achievable, and you should recommend grades that allow this, potentially lower passing grades.
2. If achievable, recommend specific letter grades for each future course from the 'futureCourses' list. Distribute the required grade points as evenly and reasonably as possible, prioritizing common academic achievement levels.
   - For example, if 3.0 is needed on average, suggesting 'B' for all courses is reasonable. If 3.8 is needed, suggesting 'A-' or 'A' is reasonable.
   - Consider the credit hours of each future course when making recommendations, as higher credit hour courses have a larger impact.
3. Formulate a comprehensive 'message' that summarizes your findings, explains whether the goal is achievable, and provides context for the recommended grades.

Output MUST be a JSON object matching the AiGradeGoalSetterOutputSchema.
Ensure the 'recommendedGrades' array includes 'courseName', 'creditHours', and 'requiredGrade' for each future course, using the exact credit hours provided in the input.
`
});

const aiGradeGoalSetterFlow = ai.defineFlow(
  {
    name: 'aiGradeGoalSetterFlow',
    inputSchema: AiGradeGoalSetterInputSchema,
    outputSchema: AiGradeGoalSetterOutputSchema,
  },
  async (input) => {
    const effectiveGradingScale = input.gradingScale || defaultGradingScale;

    // Normalize grading scale keys to uppercase for consistent lookup and ensure default values are present
    const normalizedGradingScale: Record<string, number> = {};
    for (const grade in effectiveGradingScale) {
        normalizedGradingScale[grade.trim().toUpperCase()] = effectiveGradingScale[grade];
    }
    for (const grade in defaultGradingScale) {
        const normalizedGrade = grade.trim().toUpperCase();
        if (!(normalizedGrade in normalizedGradingScale)) {
            normalizedGradingScale[normalizedGrade] = defaultGradingScale[grade];
        }
    }

    // Calculate current GPA
    const { totalCreditHours: currentTotalCredits, totalGradePoints: currentTotalGradePoints, gpa: currentCGPA } =
      calculateGPA(input.currentCourses, normalizedGradingScale);

    // Calculate total credit hours for future courses
    const futureTotalCredits = input.futureCourses.reduce((sum, course) => sum + course.creditHours, 0);

    // Calculate total credit hours for overall CGPA
    const overallTotalCredits = currentTotalCredits + futureTotalCredits;

    // Handle edge cases where no courses are present
    if (overallTotalCredits === 0) {
      return {
        achievable: false,
        recommendedGrades: [],
        message: 'No courses (current or future) provided to calculate CGPA. Please add some courses to get recommendations.',
        currentCGPA: 0,
      };
    }

    let achievableStatus = true;
    let initialMessage = '';
    let futureAvgGradePointNeeded = 0;
    let recommendedGrades: Array<{ courseName: string; creditHours: number; requiredGrade: string }> = [];

    if (futureTotalCredits === 0) {
      if (currentCGPA >= input.targetCGPA) {
        initialMessage = `You currently have a CGPA of ${currentCGPA.toFixed(2)}, which already meets or exceeds your target of ${input.targetCGPA.toFixed(2)}.`;
        achievableStatus = true;
      } else {
        initialMessage = `You currently have a CGPA of ${currentCGPA.toFixed(2)}. You have no future courses, so you cannot reach your target CGPA of ${input.targetCGPA.toFixed(2)}.`;
        achievableStatus = false;
      }
      return { achievable: achievableStatus, recommendedGrades, message: initialMessage, currentCGPA };
    }

    // Calculate the total grade points needed to achieve the target CGPA
    const requiredTotalGradePoints = input.targetCGPA * overallTotalCredits;

    // Calculate the grade points needed from future courses
    const futureGradePointsNeeded = requiredTotalGradePoints - currentTotalGradePoints;

    // Calculate the average grade point needed per credit hour in future courses
    futureAvgGradePointNeeded = futureGradePointsNeeded / futureTotalCredits;

    // Determine the highest and lowest possible grade point from the grading scale
    const maxGradePoint = Math.max(...Object.values(normalizedGradingScale));
    const minGradePoint = Math.min(...Object.values(normalizedGradingScale));

    if (futureAvgGradePointNeeded > maxGradePoint + 0.001) { // Allowing for minor floating point inaccuracies
      achievableStatus = false;
      initialMessage = `It is not possible to achieve a CGPA of ${input.targetCGPA.toFixed(2)} as it would require an average grade point higher than the maximum possible (${maxGradePoint.toFixed(2)}) in your future courses.`;
    } else if (futureAvgGradePointNeeded < minGradePoint - 0.001) { // If current GPA is already much higher than target, or target is very low
      achievableStatus = true;
      initialMessage = `You currently have a CGPA of ${currentCGPA.toFixed(2)}. To achieve your target CGPA of ${input.targetCGPA.toFixed(2)}, you need an average of ${futureAvgGradePointNeeded.toFixed(2)} grade points per credit hour in future courses. This is quite low, suggesting your current performance is strong relative to your target.`;
    } else {
      achievableStatus = true;
      initialMessage = `To reach a target CGPA of ${input.targetCGPA.toFixed(2)}, you need an average of ${futureAvgGradePointNeeded.toFixed(2)} grade points per credit hour in your future courses.`;
    }

    // Call the prompt with pre-calculated values
    const {output} = await prompt({
      currentCourses: input.currentCourses,
      futureCourses: input.futureCourses,
      targetCGPA: input.targetCGPA,
      gradingScale: normalizedGradingScale,
      currentCGPA: currentCGPA,
      futureAvgGradePointNeeded: futureAvgGradePointNeeded,
      achievableStatus: achievableStatus,
      initialMessage: initialMessage,
    });

    if (!output) {
      // Fallback in case LLM fails to produce output or produces null
      return {
        achievable: achievableStatus,
        recommendedGrades: input.futureCourses.map(c => ({...c, requiredGrade: 'Error/Recalculate'})),
        message: 'Could not generate recommendations. Please try again.',
        currentCGPA: currentCGPA,
      };
    }

    return {
      achievable: output.achievable, // Use LLM's final decision
      recommendedGrades: output.recommendedGrades,
      message: output.message,
      currentCGPA: currentCGPA, // Always use the calculated currentCGPA
    };
  }
);
