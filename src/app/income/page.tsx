"use client";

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
import { incomeSources, paymentMethods, incomeData } from "@/lib/data";
import { PlusCircle } from "lucide-react";

export default function IncomePage() {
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
          <form className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="income-source">আয়ের উৎস</Label>
                <Select>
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
                <Input id="amount" type="number" placeholder="৳" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="payment-method">পেমেন্ট মেথড</Label>
                <Select>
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
                <Label htmlFor="description">বিবরণ (ঐচ্ছিক)</Label>
                <Input id="description" placeholder="নোট" />
              </div>
            </div>
            <Button variant="default" className="bg-green-600 hover:bg-green-700">টাকা জমা করুন</Button>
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
              {incomeData.map((income, index) => (
                <TableRow key={index}>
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
