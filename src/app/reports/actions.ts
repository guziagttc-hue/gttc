"use server";

import { analyzeMonthlyReport } from "@/ai/flows/monthly-report-trends";
import { monthlyReportText } from "@/lib/data";

export async function getReportAnalysis() {
  try {
    const result = await analyzeMonthlyReport({ monthlyReport: monthlyReportText });
    return { trends: result.trends, error: null };
  } catch (e) {
    console.error(e);
    // This is a user-facing error message.
    return { trends: null, error: "AI trend analysis failed. Please check your configuration and try again." };
  }
}
