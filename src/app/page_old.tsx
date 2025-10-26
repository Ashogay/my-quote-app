"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Quote,
  Shuffle,
  Copy,
  Twitter,
  Plus,
  Trash2,
  Pause,
  Play,
  Keyboard,
} from "lucide-react";

// ---------- Quote Type ----------
interface QuoteItem {
  id: string;
  text: string;
  author?: string;
  category?: string;
  custom?: boolean;
}

// ---------- Default Quotes ----------
const SEED_QUOTES: QuoteItem[] = [
  { id: "q1", text: "The only way to do great work is to love what you do.", author: "Steve Jobs", category: "Work" },
  { id: "q2", text: "Whether you think you can or you think you can’t, you’re right.", author: "Henry Ford", category: "Mindset" },
  { id: "q3", text: "Simplicity is the soul of efficiency.", author: "Austin Freeman", category: "Design" },
  { id: "q4", text: "What we know is a drop, what we don’t know is an ocean.", author: "Isaac Newton", category: "Wisdom" },
  { id: "q5", text: "Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away.", author: "Antoine de Saint-Exupéry", category: "Design" },
  { id: "q6", text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Aristotle", category: "Habits" },
  { id: "q7", text: "If you want to go fast, go alone. If you want to go far, go together.", author: "African Proverb", category: "Team" },
  { id: "q8", text: "In the middle of difficulty lies opportunity.", author: "Albert Einstein", category: "Resilience" },
  { id: "q9", text: "It always seems impossible until it’s done.", author: "Nelson Mandela", category: "Resilience" },
  { id: "q10", text: "Make it work, make it right, make it fast.", author: "Kent Beck", category: "Engineering" },
];

// ---------- LocalStorage Helpers ----------
const STORAGE_KEY = "quote-generator.customQuotes";
const PREFS_KEY = "quote-generator.prefs";

function loadCustomQuotes(): QuoteItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}
function saveCustomQuotes(q: QuoteItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(q));
}
function loadPrefs() {
  try {
    return JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
  } catch {
    return {};
  }
}
function savePrefs(prefs: any) {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}

// ---------- Utilities ----------
const uid = () => Math.random().toString(36).slice(2, 9);
function pickNext(currentId: string | null, pool: QuoteItem[], history: string[], cap = 8) {
  const idsInHistory = new Set(history.slice(-cap));
  const candidates = pool.filter((q) => q.id !== currentId && !idsInHistory.has(q.id));
  const list = candidates.length ? candidates : pool.filter((q) => q.id !== currentId);
  if (!list.length) return null;
  return list[Math.floor(Math.random() * list.length)];
}

// ---------- Page Component ----------
export default function RandomQuotePage() {
  const [customQuotes, setCustomQuotes] = useState<QuoteItem[]>([]);
  const [prefs, setPrefs] = useState<any>(() => loadPrefs() || { auto: false, intervalSec: 10, category: "all" });
  const [current, setCurrent] = useState<QuoteItem | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [openAdd, setOpenAdd] = useState(false);
  const [formText, setFormText] = useState("");
  const [formAuthor, setFormAuthor] = useState("");
  const [formCategory, setFormCategory] = useState("");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const allQuotes = useMemo(() => [...SEED_QUOTES, ...customQuotes], [customQuotes]);
  const categories = useMemo(() => ["all", ...new Set(allQuotes.map((q) => q.category).filter(Boolean))], [allQuotes]);
  const filteredPool = useMemo(() => prefs.category === "all" ? allQuotes : allQuotes.filter((q) => q.category === prefs.category), [prefs.category, allQuotes]);

  useEffect(() => setCustomQuotes(loadCustomQuotes()), []);
  useEffect(() => savePrefs(prefs), [prefs]);

  useEffect(() => {
    if (!current && filteredPool.length) {
      const next = pickNext(null, filteredPool, history);
      if (next) setCurrent(next);
    }
  }, [filteredPool, current, history]);

  const handleNext = useCallback(() => {
    const next = pickNext(current?.id ?? null, filteredPool, history, 10);
    if (next) {
      setHistory((h) => [...h.slice(-50), next.id]);
      setCurrent(next);
    }
  }, [current?.id, filteredPool, history]);

  const handleCopy = useCallback(() => {
    if (!current) return;
    const text = `"${current.text}" — ${current.author ?? "Unknown"}`;
    navigator.clipboard.writeText(text);
  }, [current]);

  const tweetUrl = useMemo(() => {
    if (!current) return "#";
    const text = encodeURIComponent(`"${current.text}" — ${current.author ?? "Unknown"}`);
    return `https://twitter.com/intent/tweet?text=${text}`;
  }, [current]);

  // Auto mode
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!prefs.auto) return;
    timerRef.current = setInterval(() => handleNext(), Math.max(3, prefs.intervalSec) * 1000);
    return () => timerRef.current && clearInterval(timerRef.current);
  }, [prefs.auto, prefs.intervalSec, handleNext]);

  const handleAdd = () => {
    if (!formText.trim()) return;
    const newQ: QuoteItem = {
      id: `c_${uid()}`,
      text: formText.trim(),
      author: formAuthor.trim() || undefined,
      category: formCategory.trim() || undefined,
      custom: true,
    };
    const next = [...customQuotes, newQ];
    setCustomQuotes(next);
    saveCustomQuotes(next);
    setCurrent(newQ);
    setOpenAdd(false);
    setFormText("");
    setFormAuthor("");
    setFormCategory("");
  };

  const handleDelete = () => {
    if (!current?.custom) return;
    const next = customQuotes.filter((q) => q.id !== current.id);
    setCustomQuotes(next);
    saveCustomQuotes(next);
    setCurrent(null);
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-b from-zinc-900 via-zinc-950 to-black text-zinc-100 p-6">
      <div className="w-full max-w-3xl">
        <header className="mb-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-zinc-800/60 shadow">
              <Quote className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold">Random Quote Generator</h1>
              <p className="text-sm text-zinc-400">
                Press <kbd className="px-1 py-0.5 bg-zinc-800 border border-zinc-700 rounded">Space</kbd> for a new quote.
              </p>
            </div>
          </div>
          <Dialog open={openAdd} onOpenChange={setOpenAdd}>
            <DialogTrigger asChild>
              <Button variant="secondary" className="rounded-2xl"><Plus className="h-4 w-4 mr-2" />Add Quote</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add your quote</DialogTitle>
                <DialogDescription>Saved locally in your browser.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-3 py-2">
                <Label>Quote</Label>
                <Input value={formText} onChange={(e) => setFormText(e.target.value)} />
                <Label>Author</Label>
                <Input value={formAuthor} onChange={(e) => setFormAuthor(e.target.value)} />
                <Label>Category</Label>
                <Input value={formCategory} onChange={(e) => setFormCategory(e.target.value)} />
              </div>
              <DialogFooter>
                <Button onClick={handleAdd}><Plus className="h-4 w-4 mr-2" />Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </header>

        <Card className="bg-zinc-900/60 border-zinc-800 shadow-xl rounded-2xl">
          <CardHeader>
            <div className="flex flex-wrap justify-between items-center gap-3">
              <CardTitle className="text-zinc-200">Today's inspiration</CardTitle>
              <div className="flex gap-2">
                <Select value={prefs.category} onValueChange={(v) => setPrefs({ ...prefs, category: v })}>
                  <SelectTrigger className="w-[180px] rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}
                  </SelectContent>
                </Select>
                <Button onClick={handleNext} className="rounded-2xl"><Shuffle className="mr-2 h-4 w-4" />New</Button>
                <Button onClick={handleCopy} variant="secondary" className="rounded-2xl"><Copy className="mr-2 h-4 w-4" />Copy</Button>
                <Button asChild variant="ghost" className="rounded-2xl"><a href={tweetUrl} target="_blank"><Twitter className="mr-2 h-4 w-4" />Tweet</a></Button>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className="min-h-[220px] flex items-center justify-center text-center p-4">
              <AnimatePresence mode="wait">
                {current && (
                  <motion.blockquote
                    key={current.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="max-w-2xl"
                  >
                    <p className="text-xl font-medium">“{current.text}”</p>
                    <footer className="mt-3 text-sm text-zinc-400">— {current.author ?? "Unknown"}{current.category ? ` · ${current.category}` : ""}</footer>
                  </motion.blockquote>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-4 grid sm:grid-cols-2 gap-3 items-center">
              <div className="flex items-center gap-3">
                <Switch checked={prefs.auto} onCheckedChange={(v) => setPrefs({ ...prefs, auto: v })} />
                <Label className="text-zinc-300">Auto</Label>
                <Input
                  className="w-20 rounded-xl ml-2"
                  type="number"
                  min={3}
                  max={300}
                  value={prefs.intervalSec}
                  onChange={(e) => setPrefs({ ...prefs, intervalSec: Number(e.target.value) })}
                />
                <span className="text-sm text-zinc-400">sec</span>
                <Button size="icon" variant="ghost" className="ml-1 rounded-2xl" onClick={() => setPrefs({ ...prefs, auto: !prefs.auto })}>
                  {prefs.auto ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                </Button>
              </div>
              <div className="flex justify-end gap-2">
                {current?.custom && <Button onClick={handleDelete} variant="destructive" className="rounded-2xl"><Trash2 className="h-4 w-4 mr-2" />Delete</Button>}
                <Button variant="ghost" className="rounded-2xl"><Keyboard className="mr-2 h-4 w-4" />Shortcuts</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <footer className="mt-6 text-center text-xs text-zinc-500">
          Built with ❤️ using Next.js, shadcn/ui, TailwindCSS & Framer Motion.
        </footer>
      </div>
    </div>
  );
}

