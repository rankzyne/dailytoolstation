'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Home,
  LayoutGrid,
  Clock,
  Heart,
  Search,
  Moon,
  Sun,
  ChevronDown,
  Menu,
  X,
} from 'lucide-react';
import { TOOL_CATEGORIES } from '@/data/tools';

interface HeaderProps {
  onFocusSearch?: () => void;
  favoritesCount?: number;
}

export function Header({ onFocusSearch, favoritesCount = 0 }: HeaderProps) {
  const [isDark, setIsDark] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem('toolnest_theme');
    const prefersDark = savedTheme === 'dark';
    setIsDark(prefersDark);
    document.documentElement.classList.toggle('dark', prefersDark);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('toolnest_theme', next ? 'dark' : 'light');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/70 bg-white/85 backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Left: Logo & Brand */}
        <Link
          href="/"
          className="group flex items-center focus:outline-none"
          aria-label="ToolNest Home"
        >
          <Image
            src="/images/DailyToolStation Logo Banner.png"
            alt="DailyToolStation Logo"
            width={260}
            height={60}
            priority
            className="h-14 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02]"
          />
        </Link>

        {/* Center: Pill Navigation */}
        <nav
          className="hidden items-center gap-1 rounded-full border border-slate-200/70 bg-slate-100/70 p-1 md:flex dark:border-slate-800 dark:bg-slate-900/80"
          aria-label="Main navigation"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-[#2563EB] shadow-xs transition-all dark:bg-slate-800 dark:text-blue-400"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-white/70 hover:text-[#0B1120] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>All Tools</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {dropdownOpen && (
              <div
                role="menu"
                className="absolute left-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900"
              >
                {TOOL_CATEGORIES.map((cat) => (
                  <a
                    key={cat.id}
                    href={cat.href}
                    role="menuitem"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <span className="font-medium text-heading dark:text-white">
                      {cat.name}
                    </span>
                    {cat.comingSoon && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-muted dark:bg-slate-800 dark:text-slate-400">
                        Soon
                      </span>
                    )}
                  </a>
                ))}
              </div>
            )}
          </div>

          <a
            href="#recently-used"
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-body transition-colors hover:bg-slate-100 hover:text-heading dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Clock className="h-4 w-4" />
            <span>Recent</span>
          </a>

          <a
            href="#featured-tools"
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-body transition-colors hover:bg-slate-100 hover:text-heading dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Heart className="h-4 w-4" />
            <span>Favorites</span>
            {favoritesCount > 0 && (
              <span className="ml-0.5 rounded-full bg-rose-100 px-1.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:bg-rose-950 dark:text-rose-400">
                {favoritesCount}
              </span>
            )}
          </a>
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onFocusSearch}
            aria-label="Search tools"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-body transition-colors hover:bg-slate-100 hover:text-heading dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-body transition-colors hover:bg-slate-100 hover:text-heading dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <a
            href="#featured-tools"
            className="hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#6D28FF] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:inline-flex"
          >
            <LayoutGrid className="h-4 w-4" />
            <span>All Tools</span>
          </a>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-body md:hidden dark:border-slate-700 dark:text-slate-300"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-950">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl bg-surface-blue px-3 py-2.5 text-sm font-semibold text-primary dark:bg-blue-950/50 dark:text-blue-400"
            >
              <Home className="h-4 w-4" />
              <span>Home</span>
            </Link>
            <a
              href="#categories"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-body hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <LayoutGrid className="h-4 w-4" />
              <span>All Tools</span>
            </a>
            <a
              href="#recently-used"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-body hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Clock className="h-4 w-4" />
              <span>Recent</span>
            </a>
            <a
              href="#featured-tools"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-body hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Heart className="h-4 w-4" />
              <span>Favorites</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
