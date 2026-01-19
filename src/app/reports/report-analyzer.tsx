"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getReportAnalysis } from "./actions";
import { Loader2, Wand2 } from "lucide-react";

export function ReportAnalyzer() {
  const [isPending, startTransition] = useTransition();
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = () => {
    startTransition(async () => {
      setError(null);
      setAnalysis(null);
      const result = await getReportAnalysis();
      if (result.error) {
        setError(result.error);
      } else if (result.trends) {
        setAnalysis(result.trends);
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>মাসিক রিপোর্ট ট্রেন্ড বিশ্লেষণ (AI)</CardTitle>
        <CardDescription>
          এআই ব্যবহার করে আপনার মাসিক রিপোর্টের মূল ট্রেন্ডগুলো খুঁজে বের করুন।
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={handleAnalyze} disabled={isPending}>
          {isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="mr-2 h-4 w-4" />
          )}
          ট্রেন্ড বিশ্লেষণ করুন
        </Button>

        {isPending && (
          <div className="mt-4 rounded-lg border bg-card p-4">
            <p className="flex items-center text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              আপনার রিপোর্টের জন্য ট্রেন্ড বিশ্লেষণ করা হচ্ছে...
            </p>
          </div>
        )}

        {analysis && (
          <div className="mt-4 rounded-lg border bg-secondary/10 p-4">
            <h4 className="font-semibold mb-2 text-primary">শনাক্ত করা ট্রেন্ডসমূহ:</h4>
            <p className="whitespace-pre-wrap text-sm text-foreground/90">{analysis}</p>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-lg border border-destructive bg-destructive/10 p-4 text-destructive">
            <h4 className="font-semibold mb-2">একটি ত্রুটি ঘটেছে</h4>
            <p>{error}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
