"use client";
import { useEffect, useState } from "react";
import { Search, Users } from "lucide-react";
import { nombreMes, TZ } from "@/lib/constants";
import { api } from "@/lib/client";

type Miembro = { nombreApellido: string; createdAt: string };

const fechaHora = (iso: string) =>
  new Date(iso).toLocaleString("es-VE", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true });

export default function ListadoMiembros({ periodo, version }: { periodo: string; version: number }) {
  const [rows, setRows] = useState<Miembro[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    api<Miembro[]>(`/api/miembros?periodo=${periodo}`).then((r) => { setRows(r); setError(""); }).catch((e) => setError((e as Error).message));
  }, [periodo, version]);

  const lista = (rows ?? []).filter((m) => m.nombreApellido.toLowerCase().includes(q.toLowerCase()));
  return (
    <section className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm">
      <h2 className="flex items-center gap-2 text-xl font-black"><Users className="text-emerald-700" /> Miembros de {nombreMes(periodo)}</h2>
      <p className="mt-1 text-sm text-stone-500">Nombre y apellido, con la fecha y hora de inscripción (hora de Venezuela).</p>
      <div className="relative mt-4 max-w-sm">
        <Search className="absolute left-3 top-3 h-4 w-4 text-stone-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre…" aria-label="Buscar por nombre"
          className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" />
      </div>
      {error && <p role="alert" className="mt-4 text-sm font-semibold text-red-600">{error}</p>}
      {rows === null && !error && <p className="py-12 text-center text-stone-500">Cargando…</p>}
      {rows !== null && lista.length === 0 && <p className="py-12 text-center text-stone-500">{rows.length === 0 ? "Todavía no hay miembros inscritos en este periodo." : "Ningún nombre coincide con la búsqueda."}</p>}
      {lista.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead><tr className="border-b text-xs text-stone-500"><th className="w-12 py-2">N.º</th><th>Nombre y apellido</th><th className="text-right">Fecha y hora</th></tr></thead>
            <tbody>
              {lista.map((m, i) => (
                <tr key={`${m.createdAt}-${i}`} className="border-b border-stone-100 last:border-0">
                  <td className="py-2.5 text-xs font-bold text-stone-400">{i + 1}</td>
                  <td className="font-semibold">{m.nombreApellido}</td>
                  <td className="text-right text-xs text-stone-600">{fechaHora(m.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
