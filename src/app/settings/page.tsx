
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Settings, Save } from "lucide-react";
import { useFirestore, useUser, useDoc } from "@/firebase";
import { doc, setDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const settingsRef = user && firestore ? doc(firestore, "settings", user.uid) : null;
  const { data: settings, loading } = useDoc<any>(settingsRef);

  const [schoolName, setSchoolName] = useState("");

  useEffect(() => {
    if (settings?.schoolName) {
      setSchoolName(settings.schoolName);
    }
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore) return;

    try {
      await setDoc(doc(firestore, "settings", user.uid), {
        schoolName: schoolName,
      }, { merge: true });

      toast({
        title: "সফল!",
        description: "প্রতিষ্ঠানের নাম সফলভাবে সেভ করা হয়েছে।",
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "ত্রুটি",
        description: "সেভ করতে সমস্যা হয়েছে।",
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in-up">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-accent" />
            জেনারেল সেটিংস
          </CardTitle>
          <CardDescription>
            আপনার প্রতিষ্ঠানের নাম এবং অন্যান্য তথ্য এখানে পরিবর্তন করুন।
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="school-name">প্রতিষ্ঠানের নাম</Label>
              <Input
                id="school-name"
                placeholder="আপনার প্রতিষ্ঠানের নাম লিখুন"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                disabled={loading}
              />
            </div>
            <Button type="submit" className="flex items-center gap-2" disabled={loading}>
              <Save className="h-4 w-4" />
              সেভ করুন
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
