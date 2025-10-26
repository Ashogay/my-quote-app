// src/app/random-quotes/page.tsx
"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shuffle, Quote } from "lucide-react";

const QUOTES = [
  { id: "1", text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { id: "2", text: "Whether you think you can or you think you can’t, you’re right.", author: "Henry Ford" },
  { id: "3", text: "Simplicity is the soul of efficiency.", author: "Austin Freeman" },
  { id: "4", text: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
  { id: "5", text: "It always seems impossible until it’s done.", author: "Nelson Mandela" },
  { id: "6", text: "Make it work, make it right, make it fast.", author: "Kent Beck" },
];

const pickRandom = (excludeId?: string) => {
  const pool = QUOTES.filter((q) => q.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)];
};

export default function RandomQuoteAuto() {
  const [current, setCurrent] = useState(QUOTES[0]);

  const nextQuote = useCallback(() => {
    setCurrent((prev) => pickRandom(prev.id));
  }, []);

  useEffect(() => {
    const id = setInterval(nextQuote, 30000);
    return () => clearInterval(id);
  }, [nextQuote]);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 24,
        background: "#0a0a0a", // fallback dark background
        color: "#ffffff",       // fallback light text
      }}
      className="bg-gradient-to-b from-zinc-900 via-zinc-950 to-black text-zinc-100"
    >
      <Card className="max-w-2xl w-full bg-zinc-900/60 border-zinc-800 rounded-2xl shadow-xl text-center p-8">
        <CardHeader className="flex flex-col items-center space-y-2">
          <div className="p-2 bg-zinc-800/60 rounded-2xl">
            <Quote className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl font-semibold">Random Quote Generator</CardTitle>
        </CardHeader>
        <CardContent>
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
            >
              <p className="text-2xl leading-relaxed mb-4">“{current.text}”</p>
              <p className="text-sm opacity-80">— {current.author}</p>
            </motion.div>
          </AnimatePresence>
          <Button onClick={nextQuote} className="mt-6 rounded-2xl" variant="secondary">
            <Shuffle className="h-4 w-4 mr-2" />
            Next Quote
          </Button>
          <p className="mt-3 text-xs opacity-70">(Automatically changes every 30 seconds ⏱)</p>
        </CardContent>
      </Card>
    </div>
  );
}

