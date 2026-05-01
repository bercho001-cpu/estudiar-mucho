"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Flashcard } from "@/types/flashcard";

interface FlashcardViewerProps {
  flashcard: Flashcard;
}

export default function FlashcardViewer({ flashcard }: FlashcardViewerProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div className="flex min-h-[400px] items-center justify-center perspective-1000">
      <motion.div
        className="relative h-[400px] w-full max-w-2xl cursor-pointer"
        onClick={() => setIsFlipped(!isFlipped)}
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
      >
        {/* Front of card (Question) */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-white p-8 shadow-lg dark:border-zinc-800 dark:bg-zinc-950"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
        >
          <div className="mb-4 text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-500">
            Question
          </div>
          <p className="text-center text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {flashcard.question}
          </p>
          <div className="mt-8 text-sm text-zinc-500 dark:text-zinc-500">
            Click to reveal answer
          </div>
        </div>

        {/* Back of card (Answer) */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 p-8 shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <div className="mb-4 text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-500">
            Answer
          </div>
          <p className="text-center text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {flashcard.answer}
          </p>
          <div className="mt-8 text-sm text-zinc-500 dark:text-zinc-500">
            Click to see question
          </div>
        </div>
      </motion.div>
    </div>
  );
}