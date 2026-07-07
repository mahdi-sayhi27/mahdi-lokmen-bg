"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Edit, Plus, Save, Trash2, X } from "lucide-react";
import { createDocument, deleteDocument, fetchCollection, updateDocument } from "@/lib/api-client";
import { hasValidMongoEnv } from "@/lib/mongodb";
import { createManualResult, readManualResults, updateManualResults } from "@/lib/local-results";
import { mergeById } from "@/lib/utils";
import type { Result } from "@/types";

export default function TemoignagesPage() {
  const [dbUnavailable, setDbUnavailable] = useState(!hasValidMongoEnv());
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Result | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const readFileAsDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
      reader.onerror = () => reject(new Error("Impossible de lire l'image sélectionnée."));
      reader.readAsDataURL(file);
    });

  const handleScreenshotChange = (file: File | null) => {
    if (!file) {
      setSelectedImage(null);
      setPreviewUrl(null);
      return;
    }

    setSelectedImage(file);
    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const uploadImage = async (file: File) => readFileAsDataUrl(file);

  const refreshResults = useCallback(async () => {
    if (!hasValidMongoEnv()) {
      setDbUnavailable(true);
      setResults(readManualResults());
      setLoading(false);
      return;
    }

    try {
      const data = await fetchCollection<Result[]>("results", {
        orderBy: "created_at",
        sort: "desc",
      });
      setDbUnavailable(false);
      setResults(mergeById(data ?? [], readManualResults()));
    } catch (error) {
      console.error(error);
      setDbUnavailable(true);
      setResults(readManualResults());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshResults();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refreshResults]);

  const resetModal = () => {
    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedImage(null);
    setPreviewUrl(null);
    setEditing(null);
  };

  const openAdd = () => {
    resetModal();
    setShowModal(true);
  };

  const openEdit = (result: Result) => {
    setEditing(result);
    setSelectedImage(null);
    setPreviewUrl(result.screenshot_url ?? null);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      let screenshotUrl = editing?.screenshot_url ?? "";

      if (selectedImage) {
        screenshotUrl = await uploadImage(selectedImage);
      }

      if (!selectedImage && !editing?.screenshot_url) {
        console.warn("Aucune image sélectionnée pour le témoignage.");
        setSaving(false);
        return;
      }

      const payload = {
        student_name: editing?.student_name ?? "Photo Témoignage",
        specialty: editing?.specialty ?? "",
        score: editing?.score ?? "N/A",
        description: editing?.description ?? null,
        screenshot_url: screenshotUrl,
      };

      // An item that only exists in the local fallback was never actually written to
      // the remote database (a write there likely failed) — updating it there would silently match
      // zero rows and look like a success, so go straight to the local store instead.
      const isLocalOnlyEdit = editing ? readManualResults().some((item) => item.id === editing.id) : false;

      if (hasValidMongoEnv() && !isLocalOnlyEdit) {
        try {
          if (editing) {
            await updateDocument<Result>("results", editing.id, payload);
          } else {
            await createDocument<Result>("results", payload);
          }

          await refreshResults();
          setShowModal(false);
          resetModal();
          return;
        } catch (remoteError) {
          console.error(remoteError);
          setDbUnavailable(true);
        }
      }

      const savedResults = updateManualResults((current) => {
        const result = createManualResult({
          student_name: payload.student_name,
          specialty: payload.specialty,
          score: payload.score,
          description: payload.description,
          screenshot_url: payload.screenshot_url,
          id: editing?.id,
          created_at: editing?.created_at,
        });

        if (editing) {
          const existsInLocalStore = current.some((item) => item.id === editing.id);
          if (existsInLocalStore) {
            return current.map((item) => (item.id === editing.id ? result : item));
          }
          return [result, ...current];
        }

        return [result, ...current];
      });

      setResults(savedResults);
      setShowModal(false);
      resetModal();
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!hasValidMongoEnv()) {
      const savedResults = updateManualResults((current) => current.filter((item) => item.id !== id));
      setResults(savedResults);
      setDbUnavailable(true);
      return;
    }

    // Local-only entries were never written to the remote API — deleting them there would
    // silently do nothing, so remove from the local store directly instead.
    const isLocalOnly = readManualResults().some((item) => item.id === id);
    if (isLocalOnly) {
      updateManualResults((current) => current.filter((item) => item.id !== id));
      await refreshResults();
      return;
    }

    try {
      await deleteDocument("results", id);
      await refreshResults();
    } catch (error) {
      console.error(error);
      const savedResults = updateManualResults((current) => current.filter((item) => item.id !== id));
      setResults(savedResults);
      setDbUnavailable(true);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">Témoignages</h1>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 text-white font-medium text-sm hover:shadow-lg hover:shadow-sky-500/25 transition-all cursor-pointer"
          >
            <Plus size={16} /> Ajouter
          </button>
        </div>

        {dbUnavailable && (
          <div className="mb-4 rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-4 text-yellow-100">
            Mode local activé. Les témoignages sont enregistrés dans ce navigateur tant que la base de données n&apos;est pas configurée.
          </div>
        )}

        {loading && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-gray-300">
            Chargement des témoignages...
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {results.map((r, i) => (
            <motion.article key={r.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="relative mb-4">
                <div
                  className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-[#29C8E6] translate-x-2 translate-y-2"
                  aria-hidden="true"
                />
                <div className="relative aspect-[3/4] rounded-2xl sm:rounded-3xl border-2 border-[#29C8E6] bg-[#F5F2F2] overflow-hidden">
                  {r.screenshot_url ? (
                    <img
                      src={r.screenshot_url}
                      alt="Témoignage"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#8A8A8A] text-sm">
                      Pas d&apos;image
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-1">
                <button onClick={() => openEdit(r)}
                  className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                  title="Modifier">
                  <Edit size={16} />
                </button>
                <button onClick={() => handleDelete(r.id)}
                  className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/5 transition-all cursor-pointer"
                  title="Supprimer">
                  <Trash2 size={16} />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </motion.div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => { resetModal(); setShowModal(false); }}>
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-gray-900 border border-white/10 rounded-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">{editing ? "Modifier" : "Ajouter"} un témoignage</h2>
              <button onClick={() => { resetModal(); setShowModal(false); }} className="text-gray-400 hover:text-white cursor-pointer"><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Capture d&apos;écran</label>
                <label className="block border border-dashed border-white/20 rounded-xl p-4 cursor-pointer hover:border-sky-500/40 transition-all">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleScreenshotChange(e.target.files?.[0] ?? null)}
                  />
                  <div className="flex items-center justify-between gap-3 text-gray-300 text-sm">
                    <span>{previewUrl ? "Changer la capture" : "Choisir une capture"}</span>
                    <span className="text-xs text-sky-300">PNG, JPG, JPEG</span>
                  </div>
                </label>
                {previewUrl ? (
                  <div className="relative mt-4 max-w-[240px] mx-auto">
                    <div
                      className="absolute inset-0 rounded-2xl bg-[#29C8E6] translate-x-2 translate-y-2"
                      aria-hidden="true"
                    />
                    <div className="relative aspect-[3/4] rounded-2xl border-2 border-[#29C8E6] bg-[#F5F2F2] overflow-hidden">
                      <img
                        src={previewUrl}
                        alt="Aperçu de la capture"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                ) : null}
              </div>

              <button type="submit" disabled={saving} className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 text-white font-semibold cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
                <Save size={16} />
                {saving ? "Enregistrement..." : editing ? "Sauvegarder" : "Ajouter le témoignage"}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
