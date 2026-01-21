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
import { useMemo, useState } from "react";
import { isThisMonth } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface MonthlyReport {
  month: string;
  income: number;
  expense: number;
  netProfit: number;
  sortKey: string;
}

export default function ReportsPage() {
  const firestore = useFirestore();
  
  const transactionsQuery = useMemo(() => (
    firestore ? collection(firestore, "transactions") : null
  ), [firestore]);
  const { data: transactions } = useCollection<Transaction>(transactionsQuery);

  const [selectedMonth, setSelectedMonth] = useState<MonthlyReport | null>(null);
  const [monthDetails, setMonthDetails] = useState<{income: Transaction[], expense: Transaction[]}>({ income: [], expense: [] });

  const getDateFromTimestamp = (timestamp: any): Date | null => {
    if (!timestamp) return null;
    if (timestamp instanceof Date) {
      return timestamp;
    }
    if (typeof timestamp.toDate === 'function') { // Firestore Timestamp
      return timestamp.toDate();
    }
    // Object with seconds and nanoseconds (from serialization)
    if (typeof timestamp === 'object' && timestamp.seconds && typeof timestamp.seconds === 'number') {
      return new Date(timestamp.seconds * 1000);
    }
    // ISO Date string
    if (typeof timestamp === 'string') {
        const d = new Date(timestamp);
        if (!isNaN(d.getTime())) {
            return d;
        }
    }
    return null;
  };

  const report = useMemo(() => {
    if (!transactions) {
      return {
        monthlyIncome: 0,
        monthlyExpense: 0,
        netProfit: 0,
      }
    }

    const monthlyIncome = transactions
      .filter(t => {
        const d = getDateFromTimestamp(t.createdAt);
        return t.type === 'income' && d && isThisMonth(d);
      })
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
      
    const monthlyExpense = transactions
      .filter(t => {
        const d = getDateFromTimestamp(t.createdAt);
        return t.type === 'expense' && d && isThisMonth(d);
      })
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    const netProfit = monthlyIncome - monthlyExpense;

    return { monthlyIncome, monthlyExpense, netProfit };
  }, [transactions]);

  const historicalReports = useMemo((): MonthlyReport[] => {
    if (!transactions) {
      return [];
    }

    const monthlyData: { [key: string]: { income: number; expense: number } } = {};

    transactions.forEach(t => {
      const date = getDateFromTimestamp(t.createdAt);
      if (date) {
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = { income: 0, expense: 0 };
        }

        if (t.type === 'income') {
          monthlyData[monthKey].income += (Number(t.amount) || 0);
        } else {
          monthlyData[monthKey].expense += (Number(t.amount) || 0);
        }
      }
    });
    
    const reports: MonthlyReport[] = Object.keys(monthlyData)
      .map(monthKey => {
        const { income, expense } = monthlyData[monthKey];
        const date = new Date(monthKey + '-02'); // Add day to make it a valid date for localeString
        
        return {
          month: date.toLocaleString('bn-BD', { month: 'long', year: 'numeric' }),
          income,
          expense,
          netProfit: income - expense,
          sortKey: monthKey
        };
      })
      .sort((a, b) => b.sortKey.localeCompare(a.sortKey));

    return reports;
  }, [transactions]);

  const handleMonthClick = (report: MonthlyReport) => {
    if (!transactions) return;

    const [year, month] = report.sortKey.split('-').map(Number);

    const getMonthTransactions = (type: 'income' | 'expense') => 
      transactions.filter(t => {
        if (t.type !== type) return false;
        const date = getDateFromTimestamp(t.createdAt);
        return date && date.getFullYear() === year && date.getMonth() + 1 === month;
      }).sort((a, b) => {
        const dateA = getDateFromTimestamp(a.createdAt);
        const dateB = getDateFromTimestamp(b.createdAt);
        if (!dateA || !dateB) return 0;
        return dateB.getTime() - dateA.getTime();
      });

    setMonthDetails({ 
      income: getMonthTransactions('income'),
      expense: getMonthTransactions('expense'),
    });
    setSelectedMonth(report);
  };


  return (
    <div className="space-y-6 animate-fade-in-up">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-accent" />
            মাসিক রিপোর্ট (চলতি মাস)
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

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-accent" />
            পূর্ববর্তী মাসের রিপোর্ট
          </CardTitle>
          <CardDescription>
            প্রতি মাসের আয়-ব্যয়ের বিস্তারিত হিসাব। মাসের নামের উপর ক্লিক করে বিস্তারিত দেখুন।
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>মাস</TableHead>
                <TableHead className="text-right">মোট আয়</TableHead>
                <TableHead className="text-right">মোট ব্যয়</TableHead>
                <TableHead className="text-right">নিট লাভ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {historicalReports.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    কোনো রিপোর্ট পাওয়া যায়নি।
                  </TableCell>
                </TableRow>
              ) : (
                historicalReports.map((monthlyReport) => (
                  <TableRow key={monthlyReport.month}>
                    <TableCell className="font-medium">
                      <Button variant="link" className="p-0 h-auto" onClick={() => handleMonthClick(monthlyReport)}>
                        {monthlyReport.month}
                      </Button>
                    </TableCell>
                    <TableCell className="text-right font-medium text-green-600">
                      + ৳ {monthlyReport.income.toLocaleString('bn-BD')}
                    </TableCell>
                    <TableCell className="text-right font-medium text-destructive">
                      - ৳ {monthlyReport.expense.toLocaleString('bn-BD')}
                    </TableCell>
                    <TableCell className="text-right font-bold">
                      = ৳ {monthlyReport.netProfit.toLocaleString('bn-BD')}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedMonth} onOpenChange={(isOpen) => !isOpen && setSelectedMonth(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>মাসিক রিপোর্ট বিস্তারিত - {selectedMonth?.month}</DialogTitle>
            <DialogDescription>
              {selectedMonth?.month} মাসের সকল আয় ও ব্যয়ের তালিকা।
            </DialogDescription>
          </DialogHeader>
          {selectedMonth && (
            <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-6">
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell>মোট আয়</TableCell>
                    <TableCell className="text-right font-medium text-green-600">
                      + ৳ {selectedMonth.income.toLocaleString('bn-BD')}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>মোট ব্যয়</TableCell>
                    <TableCell className="text-right font-medium text-destructive">
                      - ৳ {selectedMonth.expense.toLocaleString('bn-BD')}
                    </TableCell>
                  </TableRow>
                  <TableRow className="bg-muted/50 font-bold">
                    <TableCell>নিট লাভ</TableCell>
                    <TableCell className="text-right">
                      = ৳ {selectedMonth.netProfit.toLocaleString('bn-BD')}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
      
              <div className="space-y-2">
                <h4 className="font-semibold">আয়ের তালিকা</h4>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>তারিখ</TableHead>
                      <TableHead>উৎস</TableHead>
                      <TableHead>বিবরণ</TableHead>
                      <TableHead className="text-right">পরিমাণ</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {monthDetails.income.length === 0 ? (
                       <TableRow><TableCell colSpan={4} className="text-center h-24">এই মাসে কোনো আয় হয়নি।</TableCell></TableRow>
                    ) : (
                      monthDetails.income.map((item) => (
                        <TableRow key={item.docId}>
                          <TableCell>{item.date}</TableCell>
                          <TableCell>{item.source}</TableCell>
                          <TableCell>{item.description}</TableCell>
                          <TableCell className="text-right">৳{item.amount.toLocaleString('bn-BD')}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
      
              <div className="space-y-2">
                <h4 className="font-semibold">ব্যয়ের তালিকা</h4>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>তারিখ</TableHead>
                      <TableHead>খাত</TableHead>
                      <TableHead>মেথড</TableHead>
                      <TableHead className="text-right">পরিমাণ</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {monthDetails.expense.length === 0 ? (
                       <TableRow><TableCell colSpan={4} className="text-center h-24">এই মাসে কোনো ব্যয় হয়নি।</TableCell></TableRow>
                    ) : (
                      monthDetails.expense.map((item) => (
                        <TableRow key={item.docId}>
                          <TableCell>{item.date}</TableCell>
                          <TableCell>{item.source}</TableCell>
                          <TableCell>{item.method}</TableCell>
                          <TableCell className="text-right">৳{item.amount.toLocaleString('bn-BD')}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
