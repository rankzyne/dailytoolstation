'use client';

import { useState, useEffect, useCallback } from 'react';

const FAVORITES_KEY = 'toolnest_favorites';
const RECENT_KEY = 'toolnest_recent';
const MAX_RECENT = 6;

export function useToolPreferences() {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedFavs = localStorage.getItem(FAVORITES_KEY);
      const storedRecent = localStorage.getItem(RECENT_KEY);

      if (storedFavs) {
        const parsed = JSON.parse(storedFavs);
        if (Array.isArray(parsed)) setFavorites(parsed);
      }
      if (storedRecent) {
        const parsed = JSON.parse(storedRecent);
        if (Array.isArray(parsed)) setRecentIds(parsed);
      }
    } catch {
      // Ignore localStorage parse errors
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const toggleFavorite = useCallback((toolId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(toolId)
        ? prev.filter((id) => id !== toolId)
        : [...prev, toolId];
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const recordRecent = useCallback((toolId: string) => {
    setRecentIds((prev) => {
      const next = [toolId, ...prev.filter((id) => id !== toolId)].slice(0, MAX_RECENT);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const clearRecent = useCallback(() => {
    setRecentIds([]);
    try {
      localStorage.removeItem(RECENT_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  return {
    favorites,
    recentIds,
    isLoaded,
    toggleFavorite,
    recordRecent,
    clearRecent,
  };
}
