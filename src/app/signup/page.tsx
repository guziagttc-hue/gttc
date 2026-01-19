'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { useAuth } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { Laptop } from 'lucide-react';


export default function SignupPage() {
  const [email, setEmail] = useState('guziagttc@gmail.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
        toast({
            variant: 'destructive',
            title: 'ত্রুটি',
            description: 'Firebase authentication is not initialized.',
        });
        return;
    }
    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      toast({
        title: 'সফল হয়েছে',
        description: 'আপনার একাউন্ট তৈরি হয়েছে। এখন লগইন করুন।',
      });
      router.push('/login');
    } catch (error: any) {
      console.error(error);
      let description = 'একাউন্ট তৈরি করতে সমস্যা হয়েছে।';
      if (error.code === 'auth/email-already-in-use') {
        description = 'এই ইমেইল দিয়ে ইতিমধ্যে একটি একাউন্ট আছে।';
      } else if (error.code === 'auth/weak-password') {
        description = 'পাসওয়ার্ডটি কমপক্ষে ৬ অক্ষরের হতে হবে।';
      }
      toast({
        variant: 'destructive',
        title: 'ত্রুটি',
        description: description,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="mb-8 flex items-center gap-2 text-2xl font-semibold text-primary">
        <Laptop className="h-8 w-8 text-accent" />
        <span>গুজিয়া টেকনিক্যাল ট্রেনিং সেন্টার</span>
      </div>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>নতুন একাউন্ট তৈরি করুন</CardTitle>
          <CardDescription>আপনার তথ্য দিয়ে সাইন আপ করুন।</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">ইমেইল</Label>
              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">পাসওয়ার্ড</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'প্রসেসিং...' : 'একাউন্ট তৈরি করুন'}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              আপনার কি ইতিমধ্যে একাউন্ট আছে?{' '}
              <Link href="/login" className="font-medium text-primary underline">
                লগইন করুন
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
