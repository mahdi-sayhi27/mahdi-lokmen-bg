"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Edit, ListOrdered, Plus, Save, Trash2, X } from "lucide-react";
import { createDocument, deleteDocument, fetchCollection, updateDocument } from "@/lib/api-client";
import { hasValidMongoEnv } from "@/lib/mongodb";
import { createManualDetail, readManualDetails, updateManualDetails } from "@/lib/local-details";
import { mergeById } from "@/lib/utils";
import type { Detail } from "@/types";

type FormState = {
  nom: string;
  prenom: string;
  rang: string;
};

const initialForm: FormState = {
  nom: "",
  prenom: "",
  rang: "",
};

export default function DetailsPage() {
  const [dbUnavailable, setDbUnavailable] = useState(!hasValidMongoEnv());
  const [details, setDetails] = useState<Detail[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Detail | null>(null);
  const [form, setForm] = useState<FormState>(initialForm);

  const refreshDetails = useCallback(async () => {
    if (!hasValidMongoEnv()) {
      setDbUnavailable(true);
      setDetails(readManualDetails());
      setLoading(false);
      return;
    }

    try {
      const data = await fetchCollection<Detail[]>("details", {
        orderBy: "created_at",
        sort: "desc",
      });
      setDbUnavailable(false);
      setDetails(mergeById(data ?? [], readManualDetails()));
    } catch (error) {
      console.error(error);
      setDbUnavailable(true);
      setDetails(readManualDetails());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshDetails();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refreshDetails]);

  const resetModal = () => {
    setForm(initialForm);
    setEditing(null);
  };

  const openAdd = () => {
    resetModal();
    setShowModal(true);
  };

  const openEdit = (detail: Detail) => {
    setEditing(detail);
    setForm({
      nom: detail.nom,
      prenom: detail.prenom,
      rang: detail.rang,
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        nom: form.nom.trim(),
        prenom: form.prenom.trim(),
        rang: form.rang.trim(),
      };

      // An item that only exists in the local fallback was never actually written to
      // the remote database (a write there likely failed) — updating it there would silently match
      // zero rows and look like a success, so go straight to the local store instead.
      const isLocalOnlyEdit = editing ? readManualDetails().some((item) => item.id === editing.id) : false;

      if (hasValidMongoEnv() && !isLocalOnlyEdit) {
        try {
          if (editing) {
            await updateDocument<Detail>("details", editing.id, payload);
          } else {
            await createDocument<Detail>("details", payload);
          }

          await refreshDetails();
          setShowModal(false);
          resetModal();
          return;
        } catch (remoteError) {
          console.error(remoteError);
          setDbUnavailable(true);
        }
      }

      const savedDetails = updateManualDetails((current) => {
        const detail = createManualDetail({
          ...payload,
          id: editing?.id,
          created_at: editing?.created_at,
        });

        if (editing) {
          const existsInLocalStore = current.some((item) => item.id === editing.id);
          if (existsInLocalStore) {
            return current.map((item) => (item.id === editing.id ? detail : item));
          }
          return [detail, ...current];
        }

        return [detail, ...current];
      });

      setDetails(savedDetails);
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
      const savedDetails = updateManualDetails((current) => current.filter((item) => item.id !== id));
      setDetails(savedDetails);
      setDbUnavailable(true);
      return;
    }

    // Local-only entries were never written to the remote API — deleting them there would
    // silently do nothing, so remove from the local store directly instead.
    const isLocalOnly = readManualDetails().some((item) => item.id === id);
    if (isLocalOnly) {
      updateManualDetails((current) => current.filter((item) => item.id !== id));
      await refreshDetails();
      return;
    }

    try {
      await deleteDocument("details", id);
      await refreshDetails();
    } catch (error) {
      console.error(error);
      const savedDetails = updateManualDetails((current) => current.filter((item) => item.id !== id));
      setDetails(savedDetails);
      setDbUnavailable(true);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">Détails</h1>
          <button onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 text-white font-medium text-sm hover:shadow-lg hover:shadow-sky-500/25 transition-all cursor-pointer">
            <Plus size={16} /> Ajouter
          </button>
        </div>

        {dbUnavailable && (
          <div className="mb-4 rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-4 text-yellow-100">
            Mode local activé. Les détails sont enregistrés dans ce navigateur tant que la base de données n’est pas configurée.
          </div>
        )}

        {loading && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-gray-300">
            Chargement des détails...
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {details.map((d, i) => (
            <motion.div key={d.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden group">
              <div className="h-28 bg-gradient-to-br from-sky-500/10 to-cyan-500/10 flex flex-col items-center justify-center">
                <ListOrdered className="w-7 h-7 text-sky-400/60 mb-1" />
                <span className="text-2xl font-bold text-gradient">{d.rang}</span>
              </div>
              <div className="p-5">
                <h3 className="text-white font-semibold text-sm">{d.nom}</h3>
                <p className="text-gray-400 text-xs mt-1">{d.prenom}</p>
                <div className="flex gap-2 mt-4">
                  <button onClick={() => openEdit(d)}
                    className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer">
                    <Edit size={14} />
                  </button>
                  <button onClick={() => handleDelete(d.id)}
                    className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/5 transition-all cursor-pointer">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-gray-900 border border-white/10 rounded-2xl p-8 max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">{editing ? "Modifier le détail" : "Ajouter un détail"}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white cursor-pointer"><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Nom</label>
                <input type="text" required value={form.nom}
                  onChange={(e) => setForm({ ...form, nom: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-sky-500 outline-none transition-all" />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Prénom</label>
                <input type="text" required value={form.prenom}
                  onChange={(e) => setForm({ ...form, prenom: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-sky-500 outline-none transition-all" />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Rang</label>
                <input type="text" required placeholder="1er / 32" value={form.rang}
                  onChange={(e) => setForm({ ...form, rang: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-sky-500 outline-none transition-all" />
              </div>
              <button type="submit" disabled={saving} className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 text-white font-semibold cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
                <Save size={16} />
                {saving ? "Enregistrement..." : editing ? "Sauvegarder" : "Ajouter"}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
