
"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { expenseCategories, paymentMethods, type Transaction } from "@/lib/data";
import { MinusCircle } from "lucide-react";
import { useFirestore, useCollection } from "@/firebase";
import { collection, addDoc, serverTimestamp, query, where, orderBy } from "firebase/firestore";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const toEnglish = (s: string): string => {
  const bengaliNumerals = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const englishNumerals = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  return s.split('').map(char => {
    const index = bengaliNumerals.indexOf(char);
    return index !== -1 ? englishNumerals[index] : char;
  }).join('');
};

export default function ExpensePage() {
  const firestore = useFirestore();

  const expenseQuery = useMemo(() => (
    firestore 
    ? query(collection(firestore, "transactions"), where("type", "==", "expense"), orderBy("createdAt", "desc"))
    : null
  ), [firestore]);

  const { data: expenseData, loading } = useCollection<Transaction>(expenseQuery);
  const { toast } = useToast();

  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'ক্যাশ' | 'বিকাশ/নগদ' | 'ব্যাংক'>();

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;
    if (!category || !amount || !method) {
      toast({ variant: "destructive", title: "ফর্ম পূরণ হয়নি", description: "সকল তথ্য পূরণ করুন।" });
      return;
    }

    const numericAmount = Number(toEnglish(amount));
    const transactionsRef = collection(firestore, "transactions");
    const data = {
      type: 'expense',
      source: category,
      amount: numericAmount,
      method: method,
      description: '',
      date: format(new Date(), "dd-MM-yyyy"),
      createdAt: serverTimestamp(),
    };

    addDoc(transactionsRef, data)
      .then(() => {
        toast({ title: "সফল!", description: "খরচ সেভ করা হয়েছে।" });
        setCategory(''); setAmount(''); setMethod(undefined);
      })
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'transactions',
          operation: 'create',
          requestResourceData: data
        }));
      });
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MinusCircle className="h-5 w-5 text-accent" />
            খরচ যোগ করুন
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddExpense} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expense-category">খরচের খাত</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger id="expense-category">
                    <SelectValue placeholder="খাত সিলেক্ট করুন" />
                  </SelectTrigger>
                  <SelectContent>
                    {expenseCategories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">টাকার পরিমাণ</Label>
                <Input id="amount" type="text" inputMode="numeric" placeholder="৳" value={amount} onChange={e => setAmount(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="payment-method">পেমেন্ট মেথড</Label>
                <Select value={method} onValueChange={setMethod}>
                  <SelectTrigger id="payment-method">
                    <SelectValue placeholder="মেথড সিলেক্ট করুন" />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentMethods.map((method) => (
                      <SelectItem key={method} value={method}>
                        {method}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" variant="destructive">খরচ সেভ করুন</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>সাম্প্রতিক খরচসমূহ</CardTitle>
        </CardHeader>
        <CardContent>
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
              {loading && <TableRow><TableCell colSpan={4}>লোড হচ্ছে...</TableCell></TableRow>}
              {expenseData?.map((expense) => (
                <TableRow key={expense.docId}>
                  <TableCell>{expense.date}</TableCell>
                  <TableCell>{expense.source}</TableCell>
                  <TableCell>{expense.method}</TableCell>
                  <TableCell className="text-right">৳{expense.amount.toLocaleString('bn-BD')}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
