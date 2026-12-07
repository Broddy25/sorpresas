import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { inscripciones } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ultimos4Celular } from "@/lib/ocr-parser";
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}){
  const {id}=await params; const b=await req.json();
  const allowed:Record<string,unknown>={};
  for(const k of ["estado","referencia","fechaHora","celularOrigen","celularDestino","identificacionReceptor","bancoEmisor","bancoReceptor","monto","concepto"]) if(k in b) allowed[k]= k==="monto"? String(b[k]) : k==="celularOrigen" ? ultimos4Celular(String(b[k])) : b[k];
  const [row]=await db.update(inscripciones).set(allowed as any).where(eq(inscripciones.id,Number(id))).returning();
  return NextResponse.json(row ? { ...row, celularOrigen: row.celularOrigen ? ultimos4Celular(row.celularOrigen) : row.celularOrigen } : row);
}
export async function DELETE(_:NextRequest,{params}:{params:Promise<{id:string}>}){
  const {id}=await params; await db.delete(inscripciones).where(eq(inscripciones.id,Number(id)));
  return NextResponse.json({ok:true});
}
