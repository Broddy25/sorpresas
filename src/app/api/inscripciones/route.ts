import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { inscripciones } from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";
import { ultimos4Celular } from "@/lib/ocr-parser";

function soloUltimos4(rows: any[]) {
  return rows.map((r) => ({ ...r, celularOrigen: r.celularOrigen ? ultimos4Celular(r.celularOrigen) : r.celularOrigen }));
}

export async function GET(req: NextRequest){
  const periodo = req.nextUrl.searchParams.get("periodo");
  const rows = periodo
    ? await db.select().from(inscripciones).where(eq(inscripciones.periodo, periodo)).orderBy(desc(inscripciones.createdAt))
    : await db.select().from(inscripciones).orderBy(desc(inscripciones.createdAt));
  return NextResponse.json(soloUltimos4(rows));
}
export async function POST(req: NextRequest){
  const b = await req.json();
  if(!b.cedulaRemitente || !b.cedulaRemitido || !b.nombreApellido || !b.correo || !b.telefono || !b.parroquia || !b.banco)
    return NextResponse.json({error:"Completa todos los datos del miembro"},{status:400});
  const [row]=await db.insert(inscripciones).values({
    cedulaRemitente:String(b.cedulaRemitente), cedulaRemitido:String(b.cedulaRemitido), nombreApellido:String(b.nombreApellido),
    correo:String(b.correo), telefono:String(b.telefono), parroquia:String(b.parroquia), banco:String(b.banco),
    periodo:String(b.periodo||new Date().toISOString().slice(0,7)),
    imagenNombre:b.imagenNombre||null, imagenData:b.imagenData||null, textoOcr:b.textoOcr||null,
    referencia:b.referencia||null, fechaHora:b.fechaHora||null, celularOrigen:b.celularOrigen ? ultimos4Celular(b.celularOrigen) : null, celularDestino:b.celularDestino||null,
    identificacionReceptor:b.identificacionReceptor||null, bancoEmisor:b.bancoEmisor||null, bancoReceptor:b.bancoReceptor||null,
    monto:String(b.monto||"0"), concepto:b.concepto||null, estado:b.estado||"pendiente",
  }).returning();
  return NextResponse.json(row,{status:201});
}
