// src/ai/flows/monthly-report-trends.ts
'use server';

/**
 * @fileOverview Analyzes a monthly financial report and identifies key trends.
 *
 * - analyzeMonthlyReport - A function that analyzes the report and returns a summary of key trends.
 * - AnalyzeMonthlyReportInput - The input type for the analyzeMonthlyReport function.
 * - AnalyzeMonthlyReportOutput - The return type for the analyzeMonthlyReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeMonthlyReportInputSchema = z.object({
  monthlyReport: z.string().describe('A detailed monthly report containing income and expense data.'),
});
export type AnalyzeMonthlyReportInput = z.infer<typeof AnalyzeMonthlyReportInputSchema>;

const AnalyzeMonthlyReportOutputSchema = z.object({
  trends: z.string().describe('A summary of key trends identified in the monthly report, such as significant increases or decreases in income or expenses.'),
});
export type AnalyzeMonthlyReportOutput = z.infer<typeof AnalyzeMonthlyReportOutputSchema>;

export async function analyzeMonthlyReport(input: AnalyzeMonthlyReportInput): Promise<AnalyzeMonthlyReportOutput> {
  return analyzeMonthlyReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeMonthlyReportPrompt',
  input: {schema: AnalyzeMonthlyReportInputSchema},
  output: {schema: AnalyzeMonthlyReportOutputSchema},
  prompt: `You are a financial analyst. Analyze the following monthly report and identify key trends, such as significant increases or decreases in income or expenses.

Monthly Report:
{{{monthlyReport}}}

Trends:`,
});

const analyzeMonthlyReportFlow = ai.defineFlow(
  {
    name: 'analyzeMonthlyReportFlow',
    inputSchema: AnalyzeMonthlyReportInputSchema,
    outputSchema: AnalyzeMonthlyReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
