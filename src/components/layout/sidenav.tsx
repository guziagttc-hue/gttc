"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  TrendingDown,
  Wallet,
  AreaChart,
  Laptop,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "ড্যাশবোর্ড", icon: LayoutDashboard },
  { href: "/students", label: "ছাত্রছাত্রী", icon: Users },
  { href: "/income", label: "আয় (Income)", icon: TrendingUp },
  { href: "/expenses", label: "ব্যয় (Expenses)", icon: TrendingDown },
  { href: "/accounts", label: "ব্যাংক ও হিসাব", icon: Wallet },
  { href: "/reports", label: "রিপোর্ট", icon: AreaChart },
  { href: "/online-applications", label: "অনলাইন আবেদন", icon: FileText },
];

export function SideNav() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 flex-col border-r bg-primary text-primary-foreground md:flex">
      <div className="flex h-16 items-center border-b border-sidebar-border bg-secondary px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Laptop className="h-6 w-6 text-accent" />
          <span>গুজিয়া টেকনিক্যাল ট্রেনিং সেন্টার</span>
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
    </aside>
  );
}
