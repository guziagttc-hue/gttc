"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { FileText, Printer } from "lucide-react";
import { useFirestore, useCollection } from "@/firebase";
import { collection } from "firebase/firestore";
import type { Transaction } from "@/lib/data";
import { useMemo } from "react";
import { isThisMonth } from "date-fns";

export default function ReportsPage() {
  const firestore = useFirestore();
  const transactionsRef = firestore ? collection(firestore, "transactions") : null;
  const { data: transactions } = useCollection<Transaction>(transactionsRef);

  const report = useMemo(() => {
    if (!transactions) {
      return {
        monthlyIncome: 0,
        monthlyExpense: 0,
        netProfit: 0,
      }
    }

    const monthlyIncome = transactions
      .filter(t => t.type === 'income' && t.createdAt && isThisMonth(t.createdAt.toDate()))
      .reduce((sum, t) => sum + t.amount, 0);
      
    const monthlyExpense = transactions
      .filter(t => t.type === 'expense' && t.createdAt && isThisMonth(t.createdAt.toDate()))
      .reduce((sum, t) => sum + t.amount, 0);

    const netProfit = monthlyIncome - monthlyExpense;

    return { monthlyIncome, monthlyExpense, netProfit };
  }, [transactions]);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-accent" />
            মাসিক রিপোর্ট
          </CardTitle>
          <CardDescription>
            চলতি মাসের আয়-ব্যয়ের সারসংক্ষেপ।
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>বিবরণ</TableHead>
                <TableHead className="text-right">টাকা</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>মোট আয় (চলতি মাস)</TableCell>
                <TableCell className="text-right font-medium text-green-600">
                  + ৳ {report.monthlyIncome.toLocaleString('bn-BD')}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>মোট ব্যয় (চলতি মাস)</TableCell>
                <TableCell className="text-right font-medium text-destructive">
                  - ৳ {report.monthlyExpense.toLocaleString('bn-BD')}
                </TableCell>
              </TableRow>
              <TableRow className="bg-muted/50 font-bold">
                <TableCell>নিট লাভ</TableCell>
                <TableCell className="text-right">= ৳ {report.netProfit.toLocaleString('bn-BD')}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <div className="mt-6">
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="mr-2 h-4 w-4" />
              প্রিন্ট রিপোর্ট
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
