"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, FileText, Plus, Settings } from "lucide-react";

const links = [
  { href: "/", label: "Quotations", icon: FileText },
  { href: "/catalog", label: "Product catalog", icon: BookOpen },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function AppNav() {
  const path = usePathname();
  return (
    <header className="no-print sticky top-0 z-20 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4">
        <Link href="/" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/360-logo.png" alt="" className="h-8 w-8" />
          <span className="text-sm font-bold">
            <span className="text-brand">360</span> Quotation Maker
          </span>
        </Link>
        <nav className="flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? path === "/" : path.startsWith(href);
            return (
              <Link key={href} href={href}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm ${active ? "bg-peach font-semibold text-brand-dark" : "text-slate-600 hover:bg-slate-100"}`}>
                <Icon size={15} /> {label}
              </Link>
            );
          })}
        </nav>
        <Link href="/quotation/new" className="btn btn-primary ml-auto"><Plus size={15} /> New quotation</Link>
      </div>
    </header>
  );
}
