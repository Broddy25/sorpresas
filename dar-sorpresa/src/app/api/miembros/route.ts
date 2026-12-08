import { NextRequest, NextResponse } from "next/server";
import { desc, and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { inscripciones } from "@/db/schema";
import { esPeriodo, periodoActual } from "@/lib/constants";

export const dynamic = "force-dynamic";

/** Público: SOLO nombre y apellido + fecha y hora de inscripción. Excluye los comprobantes rechazados. */
export async function GET(req: NextRequest) {
  const periodo = req.nextUrl.searchParams.get("periodo") || periodoActual();
  if (!esPeriodo(periodo)) return NextResponse.json({ error: "Periodo inválido" }, { status: 400 });
  const rows = await db
    .select({ nombreApellido: inscripciones.nombreApellido, createdAt: inscripciones.createdAt })
    .from(inscripciones)
    .where(and(eq(inscripciones.periodo, periodo), ne(inscripciones.estado, "rechazado")))
    .orderBy(desc(inscripciones.createdAt));
  return NextResponse.json(rows);
}
