import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Layers, ChevronRight } from 'lucide-react';
import { UploadZone } from './components/UploadZone';
import { MediaGrid } from './components/MediaGrid';
import { FolderSidebar } from './components/FolderSidebar';
import { AgentChat } from './components/AgentChat';
import { useMediaLibrary } from './hooks/useMediaLibrary';
import { CATEGORY_MAP } from './config/categories';
import type { Category, UploadResult } from './types';
import { cn } from './lib/utils';

export default function App() {
  const { items, loading, error, fetchAll, fetchByCategory } = useMediaLibrary();
  const [activeCategory, setActiveCategory] = useState<Category | 'all'>('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAll();
    setRefreshing(false);
  }, [fetchAll]);

  const handleUploadComplete = useCallback(async (result: UploadResult) => {
    // Refresh just the affected category after a short delay for the automation to complete
    setTimeout(async () => {
      await fetchByCategory(result.category);
    }, 3000);
  }, [fetchByCategory]);

  const filteredItems = activeCategory === 'all'
    ? items
    : items.filter((item) => item.category === activeCategory);

  const activeCategoryConfig = activeCategory !== 'all' ? CATEGORY_MAP[activeCategory] : null;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center">
              <Layers className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="font-bold text-foreground tracking-tight text-lg">MediaVault</span>
          </div>

          {/* Breadcrumb */}
          <div className="flex items-center gap-1 text-sm text-muted-foreground ml-2">
            <span
              onClick={() => setActiveCategory('all')}
              className={cn('cursor-pointer hover:text-foreground transition-colors', activeCategory === 'all' && 'text-foreground font-medium')}
            >
              All Media
            </span>
            {activeCategoryConfig && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-foreground font-medium">
                  {activeCategoryConfig.emoji} {activeCategoryConfig.label}
                </span>
              </>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{items.length} images</span>
            <button
              onClick={handleRefresh}
              disabled={loading || refreshing}
              className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground disabled:opacity-50"
              title="Refresh library"
            >
              <RefreshCw className={cn('w-4 h-4', (loading || refreshing) && 'animate-spin')} />
            </button>
          </div>
        </div>
      </header>

      {/* Upload Banner */}
      <div className="border-b border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="max-w-2xl">
            <div className="mb-4">
              <h1 className="text-xl font-bold text-foreground">AI-Powered Media Storage</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Paste any public image URL below — AI analyses the content and sorts it into the right folder automatically.
              </p>
            </div>
            <UploadZone onUploadComplete={handleUploadComplete} />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-6 flex gap-6">
        {/* Sidebar */}
        <FolderSidebar
          items={items}
          activeCategory={activeCategory}
          onSelect={setActiveCategory}
        />

        {/* Gallery */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                {activeCategoryConfig
                  ? `${activeCategoryConfig.emoji} ${activeCategoryConfig.label}`
                  : 'All Media'}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {filteredItems.length} {filteredItems.length === 1 ? 'image' : 'images'}
                {activeCategoryConfig && ` · ${activeCategoryConfig.description}`}
              </p>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-4 px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/20 text-sm text-destructive"
            >
              {error}
            </motion.div>
          )}

          <MediaGrid items={filteredItems} loading={loading} />
        </div>
      </main>

      {/* Agent Chat */}
      <AgentChat />
    </div>
  );
}
