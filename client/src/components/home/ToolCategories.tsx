import React from 'react';
import { TOOL_CATEGORIES, getCategoryToolCount } from '@/data/tools';
import { CategoryCard } from '@/components/ui/CategoryCard';

export function ToolCategories() {
  return (
    <section id="categories" className="py-5 sm:py-6" aria-label="Tool categories">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {TOOL_CATEGORIES.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              toolCount={getCategoryToolCount(category.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
