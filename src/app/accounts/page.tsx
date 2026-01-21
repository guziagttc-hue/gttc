"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, Landmark, Smartphone, type LucideIcon } from "lucide-react";
import { useFirestore, useCollection } from "@/firebase";
import { collection } from "firebase/firestore";
import type { Transaction } from "@/lib/data";
import { paymentMethods } from "@/lib/data";
import { useMemo } from "react";

const methodInfo: { [key: string]: { title: string, Icon: LucideIcon } } = {
  'ক্যাশ': { title: 'হাতে ক্যাশ আছে', Icon: Wallet },
  'ব্যাংক': { title: 'ব্যাংক ব্যালেন্স', Icon: Landmark },
  'বিকাশ/নগদ': { title: 'বিকাশ/নগদ', Icon: Smartphone },
};

export default function AccountsPage() {
  const firestore = useFirestore();
  
  const transactionsQuery = useMemo(() => (
    firestore ? collection(firestore, "transactions") : null
  ), [firestore]);
  const { data: transactions, loading } = useCollection<Transaction>(transactionsQuery);

  const accountBalances = useMemo(() => {
    if (!transactions) {
      return [];
    }

    const balancesByMethod: { [method: string]: number } = {};

    transactions.forEach(t => {
        if (!t.method) return;

        if (balancesByMethod[t.method] === undefined) {
            balancesByMethod[t.method] = 0;
        }

        const amount = Number(t.amount) || 0;
        if (t.type === 'income') {
            balancesByMethod[t.method] += amount;
        } else if (t.type === 'expense') {
            balancesByMethod[t.method] -= amount;
        }
    });

    return paymentMethods.map(method => {
        const info = methodInfo[method];
        return {
            method: method,
            balance: balancesByMethod[method] || 0,
            title: info?.title || method,
            Icon: info?.Icon || Wallet,
        }
    });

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
          {loading ? (
            <p className="text-center">হিসাব লোড হচ্ছে...</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {accountBalances.map(({ method, balance, title, Icon }) => (
                 <Card key={method}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">{title}</CardTitle>
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">৳ {balance.toLocaleString('bn-BD')}</div>
                    </CardContent>
                  </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
