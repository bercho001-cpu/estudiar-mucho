"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, Loader2 } from "lucide-react";
import { Flashcard } from "@/types/flashcard";

interface HeroProps {
  onFlashcardsGenerated?: (flashcards: Flashcard[], fileName?: string) => void;
}

export default function Hero({ onFlashcardsGenerated }: HeroProps) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [customPrompt, setCustomPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.presentationml.presentation":
        [".pptx"],
      "application/vnd.ms-powerpoint": [".ppt"],
    },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setFile(acceptedFiles[0]);
        setError(null);
      }
    },
  });

  const handleGenerateFlashcards = async () => {
    if (!file) {
      setError("Por favor, sube un archivo primero");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("customPrompt", customPrompt);

      const response = await fetch("/api/generate-flashcards", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate flashcards");
      }

      const data = await response.json();
      
      if (onFlashcardsGenerated) {
        onFlashcardsGenerated(data.flashcards, file.name);
      }
    } catch (err) {
      console.error("Error generating flashcards:", err);
      setError(
        err instanceof Error ? err.message : "Failed to generate flashcards"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-6xl">
          Genera Flashcards
          <br />
          <span className="text-zinc-600 dark:text-zinc-400">
            Desde Cualquier Documento
          </span>
        </h1>
        <p className="mt-6 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Sube tus documentos PDF, PowerPoint o Word y deja que la IA cree tarjetas de estudio para vos.
        </p>
      </div>

      <div className="mt-12 space-y-6">
        {/* File Upload */}
        <div
          {...getRootProps()}
          className={`cursor-pointer rounded-xl border-2 border-dashed p-12 text-center transition-colors ${
            isDragActive
              ? "border-zinc-400 bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900"
              : "border-zinc-300 hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-600"
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="mx-auto h-12 w-12 text-zinc-400 dark:text-zinc-600" />
          <p className="mt-4 text-sm font-medium text-zinc-900 dark:text-zinc-50">
            {file ? file.name : "Arrastra tu archivo aquí o hace clic para explorar"}
          </p>
          <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
            Soporta PDF, DOCX, DOC, PPTX, PPT
          </p>
        </div>

        {file && (
          <div className="flex items-center gap-3 rounded-lg bg-zinc-50 p-4 dark:bg-zinc-900">
            <FileText className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />
            <span className="flex-1 text-sm font-medium text-zinc-900 dark:text-zinc-50">
              {file.name}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
              }}
              className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              Eliminar
            </button>
          </div>
        )}

        {/* Custom Prompt */}
        <div>
          <label
            htmlFor="prompt"
            className="block text-sm font-medium text-zinc-900 dark:text-zinc-50"
          >
            Personaliza tus Flashcards (Opcional)
          </label>
          <textarea
            id="prompt"
            rows={3}
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="Ej.: Enfocate en definiciones, Crea preguntas adecuadas para preparación de exámenes, etc."
            className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 placeholder-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-2 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder-zinc-600 dark:focus:border-zinc-600 dark:focus:ring-zinc-600"
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Generate Button */}
        <button
          onClick={handleGenerateFlashcards}
          disabled={!file || loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Generando Flashcards...
            </>
          ) : (
            "Generar Flashcards"
          )}
        </button>
      </div>
    </div>
  );
}