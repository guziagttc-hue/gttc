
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
import { incomeSources, paymentMethods, type Transaction } from "@/lib/data";
import { PlusCircle } from "lucide-react";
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

export default function IncomePage() {
  const firestore = useFirestore();
  
  const incomeQuery = useMemo(() => (
    firestore 
    ? query(collection(firestore, "transactions"), where("type", "==", "income"), orderBy("createdAt", "desc"))
    : null
  ), [firestore]);

  const { data: incomeData, loading } = useCollection<Transaction>(incomeQuery);
  const { toast } = useToast();

  const [source, setSource] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'ক্যাশ' | 'বিকাশ/নগদ' | 'ব্যাংক'>();
  const [description, setDescription] = useState('');

  const handleAddIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;
    if (!source || !amount || !method) {
      toast({ variant: "destructive", title: "ফর্ম পূরণ হয়নি", description: "সকল তথ্য পূরণ করুন।" });
      return;
    }

    const numericAmount = Number(toEnglish(amount));
    const transactionsRef = collection(firestore, "transactions");
    const data = {
      type: 'income',
      source: source,
      amount: numericAmount,
      method: method,
      description: description,
      date: format(new Date(), "dd-MM-yyyy"),
      createdAt: serverTimestamp(),
    };

    addDoc(transactionsRef, data)
      .then(() => {
        toast({ title: "সফল!", description: "আয় যোগ করা হয়েছে।" });
        setSource(''); setAmount(''); setMethod(undefined); setDescription('');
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
            <PlusCircle className="h-5 w-5 text-accent" />
            আয় যোগ করুন
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddIncome} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="income-source">আয়ের উৎস</Label>
                <Select value={source} onValueChange={setSource}>
                  <SelectTrigger id="income-source">
                    <SelectValue placeholder="উৎস সিলেক্ট করুন" />
                  </SelectTrigger>
                  <SelectContent>
                    {incomeSources.map((source) => (
                      <SelectItem key={source} value={source}>
                        {source}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">টাকার পরিমাণ</Label>
                <Input id="amount" type="text" inputMode="numeric" placeholder="৳" value={amount} onChange={e => setAmount(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <div className="space-y-2">
                <Label htmlFor="description">বিবরণ</Label>
                <Input id="description" placeholder="নোট" value={description} onChange={e => setDescription(e.target.value)} />
              </div>
            </div>
            <Button type="submit">টাকা জমা করুন</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>সাম্প্রতিক আয়</CardTitle>
        </CardHeader>
        <CardContent>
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
              {loading && <TableRow><TableCell colSpan={4}>লোড হচ্ছে...</TableCell></TableRow>}
              {incomeData?.map((income) => (
                <TableRow key={income.docId}>
                  <TableCell>{income.date}</TableCell>
                  <TableCell>{income.source}</TableCell>
                  <TableCell>{income.description}</TableCell>
                  <TableCell className="text-right">৳{income.amount.toLocaleString('bn-BD')}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
