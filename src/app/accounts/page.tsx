"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, Landmark, Smartphone } from "lucide-react";
import { useFirestore, useCollection } from "@/firebase";
import { collection } from "firebase/firestore";
import type { Transaction } from "@/lib/data";
import { useMemo } from "react";

export default function AccountsPage() {
  const firestore = useFirestore();
  
  const transactionsQuery = useMemo(() => (
    firestore ? collection(firestore, "transactions") : null
  ), [firestore]);
  const { data: transactions } = useCollection<Transaction>(transactionsQuery);

  const balances = useMemo(() => {
    if (!transactions) {
      return { cash: 0, bank: 0, mobile: 0 };
    }
    const cash = transactions.filter(t => t.method === 'ক্যাশ').reduce((acc, t) => acc + (t.type === 'income' ? (Number(t.amount) || 0) : -(Number(t.amount) || 0)), 0);
    const bank = transactions.filter(t => t.method === 'ব্যাংক').reduce((acc, t) => acc + (t.type === 'income' ? (Number(t.amount) || 0) : -(Number(t.amount) || 0)), 0);
    const mobile = transactions.filter(t => t.method === 'বিকাশ/নগদ').reduce((acc, t) => acc + (t.type === 'income' ? (Number(t.amount) || 0) : -(Number(t.amount) || 0)), 0);
    return { cash, bank, mobile };
  }, [transactions]);


  return (
    <div className="animate-fade-in-up">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-accent" />
            ক্যাশ ও ব্যাংক হিসাব
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">হাতে ক্যাশ আছে</CardTitle>
                <Wallet className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">৳ {balances.cash.toLocaleString('bn-BD')}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">ব্যাংক ব্যালেন্স</CardTitle>
                <Landmark className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">৳ {balances.bank.toLocaleString('bn-BD')}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">বিকাশ/নগদ</CardTitle>
                <Smartphone className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">৳ {balances.mobile.toLocaleString('bn-BD')}</div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
