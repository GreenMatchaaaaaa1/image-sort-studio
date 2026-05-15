import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Link2, Loader2, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import axios from 'axios';
import { WEBHOOK_URL } from '../config/categories';
import { CATEGORY_MAP } from '../config/categories';
import type { UploadResult, Category } from '../types';
import { cn } from '../lib/utils';

interface UploadZoneProps {
  onUploadComplete: (result: UploadResult) => void;
}

type UploadState = 'idle' | 'dragging' | 'uploading' | 'analyzing' | 'done' | 'error';

export function UploadZone({ onUploadComplete }: UploadZoneProps) {
  const [state, setState] = useState<UploadState>('idle');
  const [urlInput, setUrlInput] = useState('');
  const [result, setResult] = useState<UploadResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(true);
  const dropRef = useRef<HTMLDivElement>(null);

  const processImageUrl = useCallback(async (imageUrl: string, fileName?: string) => {
    setState('analyzing');
    setErrorMsg('');
    setResult(null);

    try {
      const res = await axios.post(
        WEBHOOK_URL,
        { imageUrl, fileName: fileName || imageUrl.split('/').pop()?.split('?')[0] || 'image' },
        { timeout: 90000 } // 90 second timeout — AI analysis takes time
      );

      // The webhook returns the JsonOutput wrapped in a body field
      // Structure: { body: { category, description, tags } }
      const raw = res.data;
      const data = raw?.body ?? raw;

      const category = (data?.category || 'other') as Category;
      const description = data?.description || '';
      const tags = data?.tags || '';

      const uploadResult: UploadResult = { category, description, tags };
      setResult(uploadResult);
      setState('done');
      onUploadComplete(uploadResult);

      // Reset after showing success
      setTimeout(() => { setState('idle'); setResult(null); }, 6000);
    } catch (e: any) {
      // Surface the actual error for debugging
      let msg = 'Analysis failed. Please try again.';

      if (e.code === 'ECONNABORTED' || e.message?.includes('timeout')) {
        msg = 'Request timed out — the AI is taking longer than expected. Try again.';
      } else if (e.response) {
        const status = e.response.status;
        const serverMsg = e.response.data?.message || e.response.data?.error || '';
        if (status === 404) {
          msg = `Webhook not found (404). The automation flow may not be enabled.`;
        } else if (status === 403) {
          msg = `Access denied (403). Check flow permissions.`;
        } else {
          msg = serverMsg ? `Error ${status}: ${serverMsg}` : `Server error (${status}). Please try again.`;
        }
      } else if (e.message) {
        msg = e.message;
      }

      setErrorMsg(msg);
      setState('error');
      setTimeout(() => setState('idle'), 6000);
    }
  }, [onUploadComplete]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const text = e.dataTransfer.getData('text/plain');
    const url = (e.dataTransfer.getData('text/uri-list') || text || '').trim();
    if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
      processImageUrl(url);
    } else {
      setErrorMsg('Please drop a valid image URL starting with http:// or https://');
      setState('error');
      setTimeout(() => setState('idle'), 5000);
    }
  }, [processImageUrl]);

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setState('dragging'); };
  const handleDragLeave = (e: React.DragEvent) => {
    if (!dropRef.current?.contains(e.relatedTarget as Node)) {
      setState('idle');
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = urlInput.trim();
    if (!url) return;
    setUrlInput('');
    processImageUrl(url);
  };

  const isDragging = state === 'dragging';
  const isProcessing = state === 'analyzing' || state === 'uploading';
  const isDone = state === 'done';
  const isError = state === 'error';
  const categoryConfig = result ? CATEGORY_MAP[result.category] : null;

  return (
    <div className="w-full space-y-3">
      {/* Drop zone */}
      <motion.div
        ref={dropRef}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          'relative rounded-2xl border-2 border-dashed transition-all duration-300 overflow-hidden',
          isDragging ? 'border-primary bg-primary/10 scale-[1.01]' : 'border-border',
          isDone ? 'border-green-500/50 bg-green-500/5' : '',
          isError ? 'border-red-500/50 bg-red-500/5' : '',
          !isDragging && !isDone && !isError ? 'hover:border-primary/40 hover:bg-primary/5' : ''
        )}
        style={{ minHeight: '180px' }}
      >
        <div className="flex flex-col items-center justify-center p-8 h-full gap-4 text-center">
          <AnimatePresence mode="wait">

            {/* Analyzing */}
            {isProcessing && (
              <motion.div
                key="processing"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="relative w-16 h-16">
                  <motion.div
                    className="absolute inset-0 rounded-full bg-primary/20"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="w-7 h-7 text-primary" />
                  </div>
                  <svg className="absolute inset-0 w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary/20" />
                    <motion.circle
                      cx="32" cy="32" r="28"
                      fill="none" stroke="currentColor" strokeWidth="2"
                      className="text-primary"
                      strokeDasharray="175"
                      animate={{ strokeDashoffset: [175, 0] }}
                      transition={{ duration: 60, ease: "linear" }}
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-foreground font-semibold">AI is analysing your image…</p>
                  <p className="text-muted-foreground text-sm mt-1">This can take up to 30 seconds</p>
                </div>
              </motion.div>
            )}

            {/* Done */}
            {isDone && result && categoryConfig && (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-3"
              >
                <CheckCircle2 className="w-12 h-12 text-green-400" />
                <div>
                  <p className="text-foreground font-semibold text-lg">
                    Sorted into {categoryConfig.emoji} {categoryConfig.label}!
                  </p>
                  {result.description && (
                    <p className="text-muted-foreground text-sm mt-1 max-w-sm">{result.description}</p>
                  )}
                  {result.tags && (
                    <div className="flex flex-wrap gap-1 justify-center mt-2">
                      {result.tags.split(',').slice(0, 5).map((tag) => (
                        <span key={tag} className="px-2 py-0.5 text-xs rounded-full glass text-muted-foreground">
                          #{tag.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Error */}
            {isError && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-3 max-w-sm"
              >
                <AlertCircle className="w-10 h-10 text-red-400 shrink-0" />
                <p className="text-red-400 text-sm text-center">{errorMsg}</p>
              </motion.div>
            )}

            {/* Idle */}
            {!isProcessing && !isDone && !isError && (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-4"
              >
                <motion.div
                  className={cn(
                    'w-16 h-16 rounded-2xl flex items-center justify-center transition-colors',
                    isDragging ? 'bg-primary/30' : 'bg-muted'
                  )}
                  animate={isDragging ? { scale: [1, 1.08, 1] } : {}}
                  transition={{ duration: 0.8, repeat: Infinity }}
                >
                  <Upload className={cn('w-7 h-7', isDragging ? 'text-primary' : 'text-muted-foreground')} />
                </motion.div>
                <div>
                  <p className="text-foreground font-semibold">
                    {isDragging ? 'Release to analyse' : 'Drag & drop an image URL'}
                  </p>
                  <p className="text-muted-foreground text-sm mt-1">
                    Or paste a URL below — AI will sort it into the right folder
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 justify-center text-xs text-muted-foreground">
                  {['🏞️ Landscape', '👤 Portraits', '🏛️ Architecture', '🎨 Art', '🌿 Nature'].map((tag) => (
                    <span key={tag} className="px-2 py-1 glass rounded-full">{tag}</span>
                  ))}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>

      {/* URL Input — always visible */}
      <form onSubmit={handleUrlSubmit} className="flex gap-2">
        <div className="flex-1 relative">
          <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/photo.jpg"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all disabled:opacity-50"
            disabled={isProcessing}
          />
        </div>
        <button
          type="submit"
          disabled={isProcessing || !urlInput.trim()}
          className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-all flex items-center gap-2 shrink-0"
        >
          {isProcessing
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Analysing…</>
            : <><Sparkles className="w-4 h-4" /> Analyse</>
          }
        </button>
      </form>
    </div>
  );
}
