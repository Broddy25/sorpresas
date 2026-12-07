import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { ciclos, seleccionados, inscripciones, informes } from "@/db/schema";
import { eq, desc, and } from "drizzle-orm";

async function getOrCreateCiclo(periodo:string){
  const [ex]=await db.select().from(ciclos).where(eq(ciclos.periodo,periodo));
  if(ex) return ex;
  const [c]=await db.insert(ciclos).values({periodo}).returning(); return c;
}
async function recalcular(periodo:string){
  const ciclo=await getOrCreateCiclo(periodo);
  const rows=await db.select().from(inscripciones).where(eq(inscripciones.periodo,periodo));
  const verificadas=rows.filter(r=>r.estado==="verificado");
  const total=verificadas.reduce((s,r)=>s+Number(r.monto||0),0);
  const fondo=Math.round(total*0.25*100)/100;
  const porPersona=verificadas.length? Math.round((fondo/12)*100)/100 : Math.round((fondo/12)*100)/100;
  const [upd]=await db.update(ciclos).set({totalRecaudado:String(total),fondoSorpresa:String(fondo),montoPorPersona:String(porPersona)}).where(eq(ciclos.id,ciclo.id)).returning();
  const sels=await db.select().from(seleccionados).where(eq(seleccionados.cicloId,ciclo.id)).orderBy(seleccionados.posicion);
  return {ciclo:upd, seleccionados:sels, resumen:{miembros:rows.length, verificados:verificadas.length, pendientes:rows.filter(r=>r.estado==="pendiente").length}};
}

export async function GET(req:NextRequest){
  const periodo=req.nextUrl.searchParams.get("periodo")||new Date().toISOString().slice(0,7);
  const data=await recalcular(periodo);
  const infs=await db.select().from(informes).where(eq(informes.periodo,periodo)).orderBy(desc(informes.createdAt));
  return NextResponse.json({...data, informes:infs});
}

export async function POST(req:NextRequest){
  const b=await req.json(); const periodo=String(b.periodo||new Date().toISOString().slice(0,7));
  const ciclo=await getOrCreateCiclo(periodo);

  if(b.action==="add_seleccionados"){
    const items:{nombreApellido:string;cedula:string;parroquia?:string;banco?:string;telefono?:string;correo?:string;inscripcionId?:number}[] = b.items||[];
    if(!items.length) return NextResponse.json({error:"Sin seleccionados"},{status:400});
    const existing=await db.select().from(seleccionados).where(eq(seleccionados.cicloId,ciclo.id));
    if(existing.length+items.length>12) return NextResponse.json({error:`Solo faltan ${12-existing.length} cupos para completar los 12`},{status:400});
    const calc=await recalcular(periodo);
    for(let i=0;i<items.length;i++){
      const it=items[i];
      if(existing.some(e=>e.cedula.replace(/\D/g,"")===it.cedula.replace(/\D/g,""))) continue;
      await db.insert(seleccionados).values({cicloId:ciclo.id, inscripcionId:it.inscripcionId||null, nombreApellido:it.nombreApellido, cedula:it.cedula, parroquia:it.parroquia||null, banco:it.banco||null, telefono:it.telefono||null, correo:it.correo||null, montoAsignado:String(calc.ciclo.montoPorPersona), posicion:existing.length+i+1});
    }
    await db.update(ciclos).set({estado:"lista_recibida", listaRecibidaEn:new Date()}).where(eq(ciclos.id,ciclo.id));
    return NextResponse.json(await recalcular(periodo));
  }
  if(b.action==="remove_seleccionado"){
    await db.delete(seleccionados).where(eq(seleccionados.id,Number(b.id)));
    // reordenar
    const sels=await db.select().from(seleccionados).where(eq(seleccionados.cicloId,ciclo.id)).orderBy(seleccionados.posicion);
    for(let i=0;i<sels.length;i++) await db.update(seleccionados).set({posicion:i+1}).where(eq(seleccionados.id,sels[i].id));
    return NextResponse.json(await recalcular(periodo));
  }
  if(b.action==="toggle_pago"){
    const [s]=await db.select().from(seleccionados).where(eq(seleccionados.id,Number(b.id)));
    if(s) await db.update(seleccionados).set({estadoPago: s.estadoPago==="entregado"?"pendiente":"entregado"}).where(eq(seleccionados.id,s.id));
    return NextResponse.json(await recalcular(periodo));
  }
  if(b.action==="emitir"){
    const data=await recalcular(periodo);
    if(data.seleccionados.length!==12) return NextResponse.json({error:"Se necesitan exactamente 12 seleccionados para emitir (día 1)"},{status:400});
    for(const s of data.seleccionados) await db.update(seleccionados).set({montoAsignado:String(data.ciclo.montoPorPersona)}).where(eq(seleccionados.id,s.id));
    await db.update(ciclos).set({estado:"emitido", emitidoEn:new Date()}).where(eq(ciclos.id,ciclo.id));
    return NextResponse.json(await recalcular(periodo));
  }
  if(b.action==="enviar_informe"){
    const data=await recalcular(periodo);
    const asunto=String(b.asunto); const contenido=String(b.contenido);
    const [inf]=await db.insert(informes).values({cicloId:ciclo.id, periodo, destinatario:"lochitaclub@gmail.com", asunto, contenido, estado:"registrado"}).returning();
    await db.update(ciclos).set({estado:"informado", informeEnviadoEn:new Date()}).where(eq(ciclos.id,ciclo.id));
    return NextResponse.json({informe:inf, ...(await recalcular(periodo))});
  }
  if(b.action==="seed"){
    const demos=[
      ["V-18456231","V-20145896","María González","maria.gonzalez@gmail.com","0412-5550141","La Pastora","Banco de Venezuela","850"],
      ["V-16234890","V-19456210","José Rodríguez","jose.rodriguez@gmail.com","0414-5550142","El Recreo","Banesco","850"],
      ["V-20147852","V-22314560","Ana Pérez","ana.perez@gmail.com","0424-5550143","Candelaria","Banco Mercantil","1200"],
      ["V-15478963","V-18745632","Carlos Hernández","carlos.h@gmail.com","0416-5550144","Sucre (Catia)","BBVA Provincial","650"],
      ["V-22301458","V-25478963","Luis Fernández","luis.f@gmail.com","0412-5550145","El Valle","Bancamiga","900"],
      ["V-19874520","V-21036985","Carmen Martínez","carmen.m@gmail.com","0414-5550146","San Juan","Banco Nacional de Crédito (BNC)","750"],
      ["V-17456320","V-20147896","Pedro Sánchez","pedro.s@gmail.com","0426-5550147","La Vega","Banesco","850"],
      ["V-25413698","V-27854120","Rosa López","rosa.lopez@gmail.com","0412-5550148","Antímano","Banco de Venezuela","1000"],
    ];
    for(let i=0;i<demos.length;i++){
      const d=demos[i];
      await db.insert(inscripciones).values({cedulaRemitente:d[0],cedulaRemitido:d[1],nombreApellido:d[2],correo:d[3],telefono:d[4],parroquia:d[5],banco:d[6],periodo, monto:d[7], estado: i<6?"verificado":"pendiente", referencia:`00098765${400+i}`, fechaHora:"15/"+periodo.slice(5)+" / "+periodo.slice(0,4)+" 10:32 AM", celularOrigen:d[4].replace(/\D/g,"").slice(-4), celularDestino:"04141234567", identificacionReceptor:d[1], bancoEmisor:d[6], bancoReceptor:"Banco de Venezuela", concepto:"Aporte Dar Sorpresa", imagenNombre:"capture-demo.jpg"});
    }
    return NextResponse.json(await recalcular(periodo));
  }
  return NextResponse.json({error:"Acción no válida"},{status:400});
}
