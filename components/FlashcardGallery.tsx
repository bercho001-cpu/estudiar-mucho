"use client";

import { Flashcard } from "@/types/flashcard";
import { motion } from "framer-motion";

interface FlashcardGalleryProps {
  flashcards: Flashcard[];
  currentIndex: number;
  onSelectCard: (index: number) => void;
}

export default function FlashcardGallery({
  flashcards,
  currentIndex,
  onSelectCard,
}: FlashcardGalleryProps) {
  return (
    <div className="w-full">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          All Flashcards ({flashcards.length})
        </h3>
        <div className="text-sm text-zinc-600 dark:text-zinc-400">
          {currentIndex + 1} of {flashcards.length}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {flashcards.map((flashcard, index) => (
          <motion.button
            key={flashcard.id}
            onClick={() => onSelectCard(index)}
            className={`group relative overflow-hidden rounded-lg border p-4 text-left transition-all ${
              index === currentIndex
                ? "border-zinc-900 bg-zinc-50 shadow-md dark:border-zinc-50 dark:bg-zinc-900"
                : "border-zinc-200 bg-white hover:border-zinc-400 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
            }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-500">
              Card {index + 1}
            </div>
            <p
              className={`line-clamp-3 text-sm font-medium ${
                index === currentIndex
                  ? "text-zinc-900 dark:text-zinc-50"
                  : "text-zinc-700 dark:text-zinc-300"
              }`}
            >
              {flashcard.question}
            </p>
            {index === currentIndex && (
              <motion.div
                className="absolute bottom-0 left-0 h-1 bg-zinc-900 dark:bg-zinc-50"
                layoutId="activeIndicator"
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ duration: 0.3 }}
              />
            )}
          </motion.button>
        ))}
      </div>
    </div>
  );
}