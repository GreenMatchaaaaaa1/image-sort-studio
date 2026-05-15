import { motion } from 'framer-motion';
import { LayoutGrid } from 'lucide-react';
import { CATEGORIES } from '../config/categories';
import type { Category, MediaItem } from '../types';
import { cn } from '../lib/utils';

interface FolderSidebarProps {
  items: MediaItem[];
  activeCategory: Category | 'all';
  onSelect: (cat: Category | 'all') => void;
}

export function FolderSidebar({ items, activeCategory, onSelect }: FolderSidebarProps) {
  const totalCount = items.length;

  return (
    <aside className="w-60 shrink-0 space-y-1">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-3">Folders</p>

      {/* All */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => onSelect('all')}
        className={cn(
          'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
          activeCategory === 'all'
            ? 'bg-primary/15 text-primary border border-primary/20'
            : 'text-muted-foreground hover:text-foreground hover:bg-muted/80'
        )}
      >
        <div className={cn(
          'w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0',
          activeCategory === 'all' ? 'bg-primary/20' : 'bg-muted'
        )}>
          <LayoutGrid className="w-4 h-4" />
        </div>
        <span className="flex-1 text-left">All Media</span>
        <span className={cn(
          'text-xs px-1.5 py-0.5 rounded-full font-mono',
          activeCategory === 'all' ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
        )}>
          {totalCount}
        </span>
      </motion.button>

      <div className="h-px bg-border my-2" />

      {CATEGORIES.map((cat, i) => {
        const count = items.filter((item) => item.category === cat.id).length;
        const isActive = activeCategory === cat.id;

        return (
          <motion.button
            key={cat.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(cat.id)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
              isActive
                ? 'bg-primary/10 text-foreground border border-primary/15'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/80'
            )}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0"
              style={{ background: isActive ? `${cat.color}22` : undefined }}
            >
              <span>{cat.emoji}</span>
            </div>
            <span className="flex-1 text-left truncate">{cat.label}</span>
            <span className={cn(
              'text-xs px-1.5 py-0.5 rounded-full font-mono min-w-[20px] text-center',
              count > 0 ? 'bg-muted text-muted-foreground' : 'text-border'
            )}>
              {count}
            </span>
          </motion.button>
        );
      })}
    </aside>
  );
}
