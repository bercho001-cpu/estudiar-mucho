"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Save } from "lucide-react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Footer from "@/components/Footer";
import FlashcardViewer from "@/components/FlashcardViewer";
import FlashcardGallery from "@/components/FlashcardGallery";
import LoginPromptModal from "@/components/LoginPromptModal";
import { Flashcard } from "@/types/flashcard";
import { auth, db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";

export default function Home() {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fileName, setFileName] = useState("");
  const [saving, setSaving] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  const handleFlashcardsGenerated = (
    generatedFlashcards: Flashcard[],
    sourceFileName?: string
  ) => {
    setFlashcards(generatedFlashcards);
    setCurrentIndex(0);
    if (sourceFileName) {
      setFileName(sourceFileName);
    }
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : flashcards.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < flashcards.length - 1 ? prev + 1 : 0));
  };

  const handleSaveFlashcards = async () => {
    if (!auth.currentUser) {
      // Show login prompt modal
      setShowLoginPrompt(true);
      return;
    }

    if (flashcards.length === 0) {
      return;
    }

    setSaving(true);
    try {
      await addDoc(collection(db, "users", auth.currentUser.uid, "flashcardSets"), {
        title: fileName || "Set de Flashcards sin título",
        flashcards: flashcards,
        sourceFileName: fileName,
        createdAt: new Date(),
        userId: auth.currentUser.uid,
      });
      alert("¡Flashcards guardadas exitosamente!");
    } catch (error) {
      console.error("Error saving flashcards:", error);
      alert("Error al guardar flashcards. Intenta de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const handleLoginRedirect = () => {
    window.location.href = "/login";
  };

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-black">
      <Navbar />
      
      {/* Login Prompt Modal */}
      <LoginPromptModal
        isOpen={showLoginPrompt}
        onClose={() => setShowLoginPrompt(false)}
        onConfirm={handleLoginRedirect}
      />

      <main className="flex-1">
        {flashcards.length === 0 ? (
          <Hero
            onFlashcardsGenerated={(cards) =>
              handleFlashcardsGenerated(cards)
            }
          />
        ) : (
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {/* Save Button */}
            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                {fileName || "Tus Flashcards"}
              </h2>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setFlashcards([]);
                    setCurrentIndex(0);
                    setFileName("");
                  }}
                  className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  Generar Nuevas
                </button>
                <button
                  onClick={handleSaveFlashcards}
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Guardando..." : "Guardar Set"}
                </button>
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="mb-6 flex items-center justify-center gap-4">
              <button
                onClick={handlePrevious}
                className="rounded-full bg-white p-3 shadow-md hover:bg-zinc-50 dark:bg-zinc-950 dark:hover:bg-zinc-900"
              >
                <ChevronLeft className="h-6 w-6 text-zinc-900 dark:text-zinc-50" />
              </button>
              <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                {currentIndex + 1} / {flashcards.length}
              </span>
              <button
                onClick={handleNext}
                className="rounded-full bg-white p-3 shadow-md hover:bg-zinc-50 dark:bg-zinc-950 dark:hover:bg-zinc-900"
              >
                <ChevronRight className="h-6 w-6 text-zinc-900 dark:text-zinc-50" />
              </button>
            </div>

            {/* Flashcard Viewer */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.3 }}
              >
                <FlashcardViewer flashcard={flashcards[currentIndex]} />
              </motion.div>
            </AnimatePresence>

            {/* Flashcard Gallery */}
            <div className="mt-12">
              <FlashcardGallery
                flashcards={flashcards}
                currentIndex={currentIndex}
                onSelectCard={setCurrentIndex}
              />
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}