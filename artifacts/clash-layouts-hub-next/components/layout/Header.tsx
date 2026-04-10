"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Shield, Globe, LogOut, ChevronDown, User } from "lucide-react";
import { useTranslation, type Language } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";

const GOLD = "#C27400";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { t, language, setLanguage } = useTranslation();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const navLinks = [
    { href: "/", label: t.home },
    { href: "/blog", label: t.blog },
    { href: "/submit-base", label: t.submitBase },
    { href: "/about", label: t.about },
  ];

  const langs: { code: Language; label: string }[] = [
    { code: "en", label: "EN" },
    { code: "bn", label: "বাং" },
    { code: "hi", label: "हिं" },
  ];

  const initials = user?.display_name ? user.display_name.slice(0, 2).toUpperCase() : "";

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl text-foreground tracking-tight">
              ClashLayouts<span className="text-primary">Hub</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map(link => (
              <Link key={link.href} href={link.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${pathname === link.href ? "text-primary" : "text-muted-foreground"}`}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-1 bg-muted rounded-lg p-1">
              {langs.map(l => (
                <button key={l.code} onClick={() => setLanguage(l.code)}
                  className={`px-2 py-1 text-xs font-medium rounded-md transition-all ${language === l.code ? "bg-white shadow-sm text-primary font-semibold" : "text-muted-foreground hover:text-foreground"}`}>
                  {l.label}
                </button>
              ))}
            </div>

            {user ? (
              <div className="relative hidden sm:block" ref={userMenuRef}>
                <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl hover:bg-muted transition-colors">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ backgroundColor: GOLD }}>{initials}</div>
                  <ChevronDown className="w-3 h-3 text-muted-foreground" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-1 w-44 bg-white border border-border rounded-xl shadow-lg py-1 z-50">
                    <Link href="/profile" onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors">
                      <User className="w-4 h-4" /> Profile
                    </Link>
                    {user.is_admin && (
                      <Link href="/admin" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors">
                        <Shield className="w-4 h-4" /> Admin Panel
                      </Link>
                    )}
                    <div className="border-t border-border my-1" />
                    <button onClick={() => { logout(); setUserMenuOpen(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors">
                      <LogOut className="w-4 h-4" /> Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Log In
                </Link>
                <Link href="/signup"
                  className="text-sm font-bold px-3 py-1.5 rounded-lg text-white transition-colors hover:opacity-90"
                  style={{ backgroundColor: GOLD }}>
                  Sign Up Free
                </Link>
              </div>
            )}

            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors" aria-label="Toggle menu">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-white px-4 py-4 space-y-1">
          {navLinks.map(link => (
            <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}
              className={`block py-2 text-sm font-medium ${pathname === link.href ? "text-primary" : "text-muted-foreground"}`}>
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-border">
            {user ? (
              <>
                <Link href="/profile" className="block py-2 text-sm" onClick={() => setMobileOpen(false)}>Profile</Link>
                {user.is_admin && <Link href="/admin" className="block py-2 text-sm" onClick={() => setMobileOpen(false)}>Admin Panel</Link>}
                <button onClick={() => { logout(); setMobileOpen(false); }} className="w-full flex items-center gap-2 py-2 text-sm text-red-600">
                  <LogOut className="w-4 h-4" /> Log out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="block py-2 text-sm font-medium text-muted-foreground" onClick={() => setMobileOpen(false)}>Log In</Link>
                <Link href="/signup" className="block py-2 text-sm font-bold" style={{ color: GOLD }} onClick={() => setMobileOpen(false)}>Sign Up Free</Link>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 pt-2 border-t border-border">
            <Globe className="w-4 h-4 text-muted-foreground" />
            {langs.map(l => (
              <button key={l.code} onClick={() => { setLanguage(l.code); setMobileOpen(false); }}
                className={`px-2 py-1 text-xs font-medium rounded-md ${language === l.code ? "bg-primary text-white" : "text-muted-foreground"}`}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
