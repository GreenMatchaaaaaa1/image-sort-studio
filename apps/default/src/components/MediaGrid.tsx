import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ImageOff, Tag, Info, ExternalLink } from 'lucide-react';
import type { MediaItem } from '../types';
import { CATEGORY_MAP } from '../config/categories';

interface MediaGridProps {
  items: MediaItem[];
  loading: boolean;
}

function MediaCard({ item, index }: { item: MediaItem; index: number }) {
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);
  const cat = CATEGORY_MAP[item.category];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      className="relative rounded-xl overflow-hidden bg-muted aspect-square group cursor-pointer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {!imgError ? (
        <img
          src={item.imageUrl}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-muted-foreground">
          <ImageOff className="w-8 h-8" />
          <span className="text-xs text-center px-2 truncate max-w-full">{item.title}</span>
        </div>
      )}

      {/* Category badge */}
      <div
        className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1"
        style={{ background: `${cat?.color}22`, color: cat?.color, border: `1px solid ${cat?.color}44` }}
      >
        <span>{cat?.emoji}</span>
        <span>{cat?.label}</span>
      </div>

      {/* Hover overlay */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col justify-end p-3 gap-2"
          >
            {item.description && (
              <div className="flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-white/60 mt-0.5 shrink-0" />
                <p className="text-white/90 text-xs leading-tight line-clamp-3">{item.description}</p>
              </div>
            )}
            {item.tags && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <Tag className="w-3 h-3 text-white/50 shrink-0" />
                {item.tags.split(',').slice(0, 3).map((tag) => (
                  <span key={tag} className="text-white/70 text-xs">#{tag.trim()}</span>
                ))}
              </div>
            )}
            {item.imageUrl && (
              <a
                href={item.imageUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1 text-xs text-white/50 hover:text-white/90 transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                View original
              </a>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function SkeletonCard({ index }: { index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: index * 0.03 }}
      className="rounded-xl bg-muted aspect-square overflow-hidden"
    >
      <div className="w-full h-full animate-pulse bg-gradient-to-br from-muted to-secondary" />
    </motion.div>
  );
}

export function MediaGrid({ items, loading }: MediaGridProps) {
  const hasItems = items.length > 0;

  if (loading && !hasItems) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {Array.from({ length: 10 }).map((_, i) => <SkeletonCard key={i} index={i} />)}
      </div>
    );
  }

  if (!hasItems && !loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
        <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center">
          <ImageOff className="w-10 h-10 text-muted-foreground" />
        </div>
        <div>
          <p className="text-foreground font-medium">No images yet</p>
          <p className="text-muted-foreground text-sm mt-1">Upload your first image above — AI will sort it automatically</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
      {items.map((item, i) => (
        <MediaCard key={item.id} item={item} index={i} />
      ))}
      {loading && Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={`sk-${i}`} index={i} />)}
    </div>
  );
}
