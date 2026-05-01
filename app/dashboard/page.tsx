"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { auth, db } from "@/lib/firebase";
import { collection, query, getDocs, deleteDoc, doc, orderBy } from "firebase/firestore";
import { FlashcardSet } from "@/types/flashcard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Trash2, FileText, Loader2 } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const [flashcardSets, setFlashcardSets] = useState<FlashcardSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (!user) {
        router.push("/login");
      } else {
        loadFlashcardSets(user.uid);
      }
    });

    return () => unsubscribe();
  }, [router]);

  const loadFlashcardSets = async (userId: string) => {
    try {
      const q = query(
        collection(db, "users", userId, "flashcardSets"),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      const sets: FlashcardSet[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        sets.push({
          id: doc.id,
          title: data.title,
          flashcards: data.flashcards,
          sourceFileName: data.sourceFileName,
          createdAt: data.createdAt.toDate(),
          userId: data.userId,
        });
      });
      setFlashcardSets(sets);
    } catch (error) {
      console.error("Error loading flashcard sets:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (setId: string) => {
    if (!auth.currentUser) return;
    
    if (!confirm("¿Estás seguro de que querés eliminar este set de flashcards?")) {
      return;
    }

    setDeleting(setId);
    try {
      await deleteDoc(doc(db, "users", auth.currentUser.uid, "flashcardSets", setId));
      setFlashcardSets((prev) => prev.filter((set) => set.id !== setId));
    } catch (error) {
      console.error("Error deleting flashcard set:", error);
      alert("Error al eliminar el set de flashcards. Intenta de nuevo.");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-black">
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
                Mis Flashcards
              </h1>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Administra tus sets de flashcards guardados
              </p>
            </div>
            <Link
              href="/"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Crear Nuevo Set
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
            </div>
          ) : flashcardSets.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-700 dark:bg-zinc-950">
              <FileText className="mx-auto h-12 w-12 text-zinc-400 dark:text-zinc-600" />
              <h3 className="mt-4 text-lg font-medium text-zinc-900 dark:text-zinc-50">
                No tenés flashcards guardadas
              </h3>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Comenzá generando tu primer set de flashcards desde un documento
              </p>
              <Link
                href="/"
                className="mt-6 inline-flex items-center rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Crear tu primer set
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {flashcardSets.map((set) => (
                <div
                  key={set.id}
                  className="group relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                      {set.title}
                    </h3>
                    <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                      {set.flashcards.length} tarjetas
                    </p>
                  </div>

                  <div className="mb-4 text-xs text-zinc-500 dark:text-zinc-500">
                    Creado el {new Date(set.createdAt).toLocaleDateString('es-AR')}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      onClick={() => {
                        alert("Próximamente: Ver y estudiar flashcards");
                      }}
                      className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                    >
                      Ver Tarjetas
                    </button>
                    <button
                      onClick={() => handleDelete(set.id)}
                      disabled={deleting === set.id}
                      className="rounded-lg border border-red-300 p-2 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                    >
                      {deleting === set.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}