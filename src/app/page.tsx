"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell } from "lucide-react";
import { useFirestore, useCollection } from "@/firebase";
import { collection, query } from "firebase/firestore";
import type { Student, Transaction } from "@/lib/data";
import { useMemo } from "react";
import { isToday, isYesterday, isThisMonth } from "date-fns";

export default function Home() {
  const firestore = useFirestore();
  
  const studentsQuery = useMemo(() => (
    firestore ? collection(firestore, "students") : null
  ), [firestore]);
  const transactionsQuery = useMemo(() => (
    firestore ? collection(firestore, "transactions") : null
  ), [firestore]);
  
  const { data: students } = useCollection<Student>(studentsQuery);
  const { data: transactions } = useCollection<Transaction>(transactionsQuery);

  const getDateFromTimestamp = (timestamp: any): Date | null => {
    if (!timestamp) return null;
    if (timestamp instanceof Date) {
      return timestamp;
    }
    if (typeof timestamp.toDate === 'function') {
      return timestamp.toDate();
    }
    if (timestamp.seconds && typeof timestamp.seconds === 'number') {
      return new Date(timestamp.seconds * 1000);
    }
    return null;
  }

  const stats = useMemo(() => {
    if (!transactions || !students) {
      return {
        todaysIncome: 0,
        yesterdaysIncome: 0,
        todaysExpense: 0,
        activeStudents: 0,
        newStudentsToday: 0,
        monthlyNetProfit: 0,
        totalDue: 0,
        totalStudents: 0,
      };
    }

    const todaysIncome = transactions
      .filter(t => {
        const d = getDateFromTimestamp(t.createdAt);
        return t.type === 'income' && d && isToday(d);
      })
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
      
    const yesterdaysIncome = transactions
      .filter(t => {
        const d = getDateFromTimestamp(t.createdAt);
        return t.type === 'income' && d && isYesterday(d);
      })
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    const todaysExpense = transactions
      .filter(t => {
        const d = getDateFromTimestamp(t.createdAt);
        return t.type === 'expense' && d && isToday(d);
      })
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    const activeStudents = students.filter(s => (s.enrollmentStatus || 'চলমান') === 'চলমান').length;

    const newStudentsToday = students.filter(s => {
      const d = getDateFromTimestamp(s.createdAt);
      return d && isToday(d);
    }).length;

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

    const monthlyNetProfit = monthlyIncome - monthlyExpense;

    const totalDue = students.reduce((sum, s) => sum + (Number(s.due) || 0), 0);

    return {
      todaysIncome,
      yesterdaysIncome,
      todaysExpense,
      activeStudents,
      newStudentsToday,
      monthlyNetProfit,
      totalDue,
      totalStudents: students.length,
    };
  }, [transactions, students]);

  return (
    <div className="animate-fade-in-up">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
        <Card className="border-l-4 border-green-500">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">আজকের মোট আয়</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">৳ {stats.todaysIncome.toLocaleString('bn-BD')}</div>
            <p className="text-xs text-muted-foreground">গতকাল: ৳ {stats.yesterdaysIncome.toLocaleString('bn-BD')}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-destructive">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">আজকের মোট ব্যয়</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">৳ {stats.todaysExpense.toLocaleString('bn-BD')}</div>
            <p className="text-xs text-muted-foreground">&nbsp;</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-accent">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">এক্টিভ ছাত্রছাত্রী</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeStudents.toLocaleString('bn-BD')} জন</div>
            <p className="text-xs text-muted-foreground">নতুন ভর্তি আজ: {stats.newStudentsToday.toLocaleString('bn-BD')} জন</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-primary">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">মোট ছাত্রছাত্রী</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStudents.toLocaleString('bn-BD')} জন</div>
            <p className="text-xs text-muted-foreground">সকল ব্যাচ মিলিয়ে</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-yellow-500">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">ছাত্রদের মোট বাকি</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">৳ {stats.totalDue.toLocaleString('bn-BD')}</div>
            <p className="text-xs text-muted-foreground">সকল ছাত্রছাত্রী থেকে</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-green-600">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">নেট প্রফিট (মাসিক)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">৳ {stats.monthlyNetProfit.toLocaleString('bn-BD')}</div>
            <p className="text-xs text-muted-foreground">চলতি মাস</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Bell className="h-5 w-5 text-accent" />
          <CardTitle>নোটিশ বোর্ড</CardTitle>
        </CardHeader>
        <CardContent>
          <p>এখানে নোটিশ দেখানো হবে।</p>
        </CardContent>
      </Card>
    </div>
  );
}
