
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  Menu,
  UserCircle,
  Laptop,
  LayoutDashboard,
  Users,
  TrendingUp,
  TrendingDown,
  Wallet,
  AreaChart,
  LogOut,
  FileText,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth, useUser, useFirestore, useDoc } from "@/firebase";
import { signOut } from "firebase/auth";
import { doc } from "firebase/firestore";


const navItems = [
  { href: "/", label: "ড্যাশবোর্ড", icon: LayoutDashboard },
  { href: "/students", label: "ছাত্রছাত্রী", icon: Users },
  { href: "/income", label: "আয় (Income)", icon: TrendingUp },
  { href: "/expenses", label: "ব্যয় (Expenses)", icon: TrendingDown },
  { href: "/accounts", label: "ব্যাংক ও হিসাব", icon: Wallet },
  { href: "/reports", label: "রিপোর্ট", icon: AreaChart },
  { href: "/online-applications", label: "অনলাইন আবেদন", icon: FileText },
  { href: "/settings", label: "সেটিংস", icon: Settings },
];

const pageTitles: { [key: string]: string } = {
  "/": "ম্যানেজমেন্ট প্যানেল",
  "/students": "ছাত্রছাত্রী ম্যানেজমেন্ট",
  "/income": "আয় ম্যানেজমেন্ট",
  "/expenses": "ব্যয় ম্যানেজমেন্ট",
  "/accounts": "ব্যাংক ও হিসাব",
  "/reports": "রিপোর্ট",
  "/online-applications": "অনলাইন আবেদনসমূহ",
  "/settings": "সেটিংস",
};

export function Header() {
  const pathname = usePathname();
  const auth = useAuth();
  const { user } = useUser();
  const firestore = useFirestore();
  
  const settingsRef = user && firestore ? doc(firestore, "settings", user.uid) : null;
  const { data: settings } = useDoc<any>(settingsRef);
  
  const centerName = settings?.schoolName || "ট্রেনিং সেন্টার";

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
    }
  };

  return (
    <header className="flex h-16 items-center justify-between border-b bg-card px-4 md:px-6">
      <div className="flex items-center gap-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="md:hidden">
              <Menu className="h-6 w-6" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="bg-primary text-primary-foreground p-0 w-64">
            <div className="flex h-16 items-center border-b border-sidebar-border bg-secondary px-6">
              <Link href="/" className="flex items-center gap-2 font-semibold">
                <Laptop className="h-6 w-6 text-accent" />
                <span className="truncate">{centerName}</span>
              </Link>
            </div>
            <nav className="flex-1 overflow-y-auto py-2">
              <ul className="grid items-start gap-1 px-2">
                {navItems.map(({ href, label, icon: Icon }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:bg-secondary/80",
                        pathname === href ? "bg-secondary" : ""
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </SheetContent>
        </Sheet>
        <h1 className="text-lg md:text-xl font-semibold">{pageTitles[pathname] ?? "ম্যানেজমেন্ট প্যানেল"}</h1>
      </div>
      <div className="flex items-center gap-2 text-sm font-medium">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 p-2">
              <span className="hidden sm:inline">{user?.email || 'অ্যাডমিন'}</span>
              <UserCircle className="h-8 w-8 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
             <Link href="/settings">
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>সেটিংস</span>
              </DropdownMenuItem>
            </Link>
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>লগ আউট</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
