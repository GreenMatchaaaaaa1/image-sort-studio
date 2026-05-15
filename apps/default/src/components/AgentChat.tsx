import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { useAgentChat, createConversation } from '@/lib/agent-chat';
import { AGENT_ID } from '../config/categories';
import { cn } from '../lib/utils';

export function AgentChat() {
  const [open, setOpen] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [starting, setStarting] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const { sendMessage, messages, isConnected } = useAgentChat(AGENT_ID, conversationId);

  const handleOpen = async () => {
    setOpen(true);
    if (!conversationId) {
      setStarting(true);
      try {
        const { conversationId: newId } = await createConversation(AGENT_ID);
        setConversationId(newId);
      } catch {
        // silent fail
      } finally {
        setStarting(false);
      }
    }
  };

  const handleSend = async () => {
    if (!input.trim() || !conversationId) return;
    const text = input.trim();
    setInput('');
    await sendMessage(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const starterPrompts = [
    'How does auto-sorting work?',
    'What goes in each folder?',
    'Tips for better results?',
  ];

  return (
    <>
      {/* Floating button */}
      <motion.button
        onClick={handleOpen}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-xl shadow-primary/30 transition-shadow hover:shadow-primary/50"
        aria-label="Open Media Curator"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="w-6 h-6 text-white" />
            </motion.div>
          ) : (
            <motion.div key="chat" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
              <MessageSquare className="w-6 h-6 text-white" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-24 right-6 z-40 w-96 h-[500px] flex flex-col rounded-2xl overflow-hidden shadow-2xl shadow-black/50"
            style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-muted/50">
              <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Media Curator</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <span className={cn('w-1.5 h-1.5 rounded-full', isConnected ? 'bg-green-400' : 'bg-muted-foreground')} />
                  {isConnected ? 'Online' : starting ? 'Connecting...' : 'Offline'}
                </p>
              </div>
              <button onClick={() => setOpen(false)} className="ml-auto text-muted-foreground hover:text-foreground transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {messages.length === 0 && !starting && (
                <div className="space-y-4">
                  <div className="flex items-start gap-2">
                    <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4 text-primary" />
                    </div>
                    <div className="glass rounded-xl rounded-tl-sm px-3 py-2.5 max-w-[80%]">
                      <p className="text-sm text-foreground leading-relaxed">
                        Hello! I'm your Media Curator 🖼️ Your images are automatically analysed and sorted into the right folders the moment you upload them. How can I help?
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pl-9">
                    {starterPrompts.map((p) => (
                      <button
                        key={p}
                        onClick={() => { setInput(p); }}
                        className="text-xs px-2.5 py-1.5 glass rounded-lg text-muted-foreground hover:text-foreground transition-colors text-left"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {starting && (
                <div className="flex items-center justify-center py-8 gap-2 text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Connecting to curator...</span>
                </div>
              )}

              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn('flex items-start gap-2', isUser && 'flex-row-reverse')}
                  >
                    <div className={cn(
                      'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
                      isUser ? 'bg-primary/30' : 'bg-muted'
                    )}>
                      {isUser ? <User className="w-3.5 h-3.5 text-primary" /> : <Bot className="w-3.5 h-3.5 text-muted-foreground" />}
                    </div>
                    <div className={cn(
                      'rounded-xl px-3 py-2.5 max-w-[80%] text-sm leading-relaxed',
                      isUser
                        ? 'bg-primary text-primary-foreground rounded-tr-sm'
                        : 'glass text-foreground rounded-tl-sm'
                    )}>
                      {msg.content || (
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Thinking...</span>
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="px-4 py-3 border-t border-border">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about your media..."
                  disabled={!conversationId}
                  className="flex-1 px-3 py-2 rounded-xl bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all disabled:opacity-50"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || !conversationId}
                  className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-all shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
