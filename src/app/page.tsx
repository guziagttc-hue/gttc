import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell } from "lucide-react";

export default function Home() {
  return (
    <div className="animate-fade-in-up">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card className="border-l-4 border-green-500">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">আজকের মোট আয়</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">৳ ০</div>
            <p className="text-xs text-muted-foreground">গতকাল: ৳ ০</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-destructive">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">আজকের মোট ব্যয়</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">৳ ০</div>
            <p className="text-xs text-muted-foreground">&nbsp;</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-accent">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">এক্টিভ ছাত্রছাত্রী</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">০ জন</div>
            <p className="text-xs text-muted-foreground">নতুন ভর্তি: ০ জন</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-primary">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">নেট প্রফিট (মাসিক)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">৳ ০</div>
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
