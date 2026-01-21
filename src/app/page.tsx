"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell } from "lucide-react";
import { useFirestore, useCollection } from "@/firebase";
import { collection } from "firebase/firestore";
import type { Student, Transaction } from "@/lib/data";
import { useMemo } from "react";
import { isToday } from "date-fns";

export default function Home() {
  const firestore = useFirestore();
  
  const studentsQuery = useMemo(() => (
    firestore ? collection(firestore, "students") : null
  ), [firestore]);
  const transactionsQuery = useMemo(() => (
    firestore ? collection(firestore, "transactions") : null
  ), [firestore]);
  
  const { data: students, loading: studentsLoading } = useCollection<Student>(studentsQuery);
  const { data: transactions, loading: transactionsLoading } = useCollection<Transaction>(transactionsQuery);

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
  }

  const stats = useMemo(() => {
    const isLoading = studentsLoading || transactionsLoading;
    if (isLoading || !transactions || !students) {
      return {
        totalIncome: 0,
        totalExpense: 0,
        activeStudents: 0,
        newStudentsToday: 0,
        dailyNetProfit: 0,
        totalDue: 0,
        totalStudents: 0,
      };
    }

    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
      
    const totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    const activeStudents = students.filter(s => (s.enrollmentStatus || 'চলমান') === 'চলমান').length;

    const newStudentsToday = students.filter(s => {
      const d = getDateFromTimestamp(s.createdAt);
      return d && isToday(d);
    }).length;

    const dailyIncome = transactions
      .filter(t => {
        const d = getDateFromTimestamp(t.createdAt);
        return t.type === 'income' && d && isToday(d);
      })
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
      
    const dailyExpense = transactions
      .filter(t => {
        const d = getDateFromTimestamp(t.createdAt);
        return t.type === 'expense' && d && isToday(d);
      })
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    const dailyNetProfit = dailyIncome - dailyExpense;

    const totalDue = students.reduce((sum, s) => sum + (Number(s.due) || 0), 0);

    return {
      totalIncome,
      totalExpense,
      activeStudents,
      newStudentsToday,
      dailyNetProfit,
      totalDue,
      totalStudents: students.length,
    };
  }, [transactions, students, studentsLoading, transactionsLoading]);

  return (
    <div className="animate-fade-in-up">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
        <Card className="border-l-4 border-green-500">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">সর্বমোট আয়</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">৳ {stats.totalIncome.toLocaleString('bn-BD')}</div>
            <p className="text-xs text-muted-foreground">প্রতিষ্ঠার শুরু থেকে মোট</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-destructive">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">সর্বমোট ব্যয়</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">৳ {stats.totalExpense.toLocaleString('bn-BD')}</div>
            <p className="text-xs text-muted-foreground">প্রতিষ্ঠার শুরু থেকে মোট</p>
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
            <CardTitle className="text-sm font-medium text-muted-foreground">নেট প্রফিট (আজকের)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">৳ {stats.dailyNetProfit.toLocaleString('bn-BD')}</div>
            <p className="text-xs text-muted-foreground">আজকের দিনের হিসাব</p>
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
