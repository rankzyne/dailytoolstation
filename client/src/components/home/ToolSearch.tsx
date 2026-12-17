'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { TOOLS } from '@/data/tools';
import { ToolItem } from '@/types/tool';

interface ToolSearchProps {
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onSelectTool: (tool: ToolItem) => void;
}

export function ToolSearch({ inputRef, onSelectTool }: ToolSearchProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    return TOOLS.filter((tool) => {
      const inName = tool.name.toLowerCase().includes(trimmed);
      const inCat = tool.categoryLabel.toLowerCase().includes(trimmed);
      const inKeywords = tool.keywords.some((kw) => kw.toLowerCase().includes(trimmed));
      return inName || inCat || inKeywords;
    }).slice(0, 6);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef?.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleShortcut);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleShortcut);
    };
  }, [inputRef]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || results.length === 0) {
      if (e.key === 'Escape') setIsOpen(false);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      const selected = results[activeIndex];
      if (selected) {
        onSelectTool(selected);
        setIsOpen(false);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results.length > 0) {
      onSelectTool(results[activeIndex >= 0 ? activeIndex : 0]);
      setIsOpen(false);
    }
  };

  return (
    <section className="relative z-20 -mt-4 px-4 sm:px-6 lg:px-10" aria-label="Search tools">
      <div className="mx-auto max-w-[1000px]" ref={containerRef}>
        <form
          onSubmit={handleSubmit}
          className="flex h-[60px] items-center gap-2 rounded-full border border-slate-200/90 bg-white p-1.5 pl-5 shadow-search transition-all duration-200 focus-within:border-primary/40 focus-within:ring-4 focus-within:ring-primary/10 dark:border-slate-700 dark:bg-slate-900"
        >
          <Search className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
              setActiveIndex(-1);
            }}
            onFocus={() => {
              if (query.trim()) setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search for a tool... (e.g. compress pdf, resize image, qr generator)"
            aria-label="Search for a tool"
            aria-autocomplete="list"
            role="combobox"
            aria-controls="tool-search-listbox"
            aria-expanded={isOpen && results.length > 0}
            className="w-full bg-transparent py-2 text-sm text-heading placeholder:text-slate-400 focus:outline-none sm:text-[15px] dark:text-white"
          />

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setIsOpen(false);
                inputRef?.current?.focus();
              }}
              aria-label="Clear search"
              className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <button
            type="submit"
            className="shrink-0 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover sm:px-6"
          >
            Search
          </button>
        </form>

        {/* Quick Popular Chips */}
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-xs text-muted">
          <span className="font-medium text-slate-500">Popular:</span>
          {['Compress PDF', 'Image Resizer', 'Background Remover', 'QR Code Generator'].map((label) => {
            const matched = TOOLS.find((t) => t.name.toLowerCase() === label.toLowerCase());
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (matched) onSelectTool(matched);
                }}
                className="rounded-full border border-slate-200/90 bg-white px-3 py-1 font-medium text-slate-600 transition-colors hover:border-primary/40 hover:bg-surface-blue hover:text-primary dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Autocomplete Dropdown */}
        {isOpen && query.trim().length > 0 && (
          <div
            id="tool-search-listbox"
            role="listbox"
            className="mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            {results.length > 0 ? (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {results.map((tool, index) => (
                  <li key={tool.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={index === activeIndex}
                      onClick={() => {
                        onSelectTool(tool);
                        setIsOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-4 py-3 text-left transition-colors ${
                        index === activeIndex
                          ? 'bg-surface-blue dark:bg-blue-950/50'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <div>
                        <p className="font-heading text-sm font-semibold text-heading dark:text-white">
                          {tool.name}
                        </p>
                        <p className="text-xs text-muted dark:text-slate-400">
                          {tool.categoryLabel} &middot; {tool.description}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-4 py-4 text-center text-sm text-muted dark:text-slate-400">
                No tools found for &ldquo;{query}&rdquo;. Try &ldquo;PDF&rdquo;, &ldquo;Image&rdquo;, or &ldquo;QR&rdquo;.
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
