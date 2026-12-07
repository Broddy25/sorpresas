"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Gift, Users, Wallet, CalendarClock, UploadCloud, ScanText, CheckCircle2, XCircle, Clock, Search, Trash2, Eye, Send, FileText, Sparkles, Download, Plus, ListChecks, PartyPopper, Mail, ShieldCheck, RefreshCw, Image as ImageIcon, ClipboardPaste, Trophy, Landmark } from "lucide-react";
import { BANCOS, PARROQUIAS, DESTINATARIO_INFORME, periodoActual, nombreMes, fmtBs } from "@/lib/constants";
import { extraerDatos, ultimos4Celular, vacio, TEXTO_EJEMPLO, type DatosComprobante } from "@/lib/ocr-parser";

type Inscripcion = any; type CicloData = any;
const inp = "w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100";
const lbl = "text-xs font-bold uppercase tracking-wide text-stone-600";

function periodoFechas(periodo:string){
  const [y,m]=periodo.split("-").map(Number);
  const lista=new Date(y,m-1,28);
  const emision=new Date(y,m,1);
  const informe=new Date(y,m,2);
  const f=(d:Date)=>d.toLocaleDateString("es-VE",{day:"numeric",month:"long",year:"numeric"});
  return {lista:f(lista), emision:f(emision), informe:f(informe)};
}

export default function Page(){
  const [tab,setTab]=useState<"inscribir"|"miembros"|"ciclo"|"informe">("inscribir");
  const [periodo,setPeriodo]=useState(periodoActual());
  const [inscripciones,setInscripciones]=useState<Inscripcion[]>([]);
  const [cicloData,setCicloData]=useState<CicloData>(null);
  const [loading,setLoading]=useState(true);
  const [msg,setMsg]=useState("");
  const fechas=periodoFechas(periodo);

  const cargar=useCallback(async()=>{
    setLoading(true);
    try{
      const [a,b]=await Promise.all([fetch(`/api/inscripciones?periodo=${periodo}`).then(r=>r.json()), fetch(`/api/ciclos?periodo=${periodo}`).then(r=>r.json())]);
      setInscripciones(Array.isArray(a)?a:[]); setCicloData(b);
    }catch{} setLoading(false);
  },[periodo]);
  useEffect(()=>{cargar();},[cargar]);

  const stats=useMemo(()=>{
    const total=inscripciones.filter((i:any)=>i.estado==="verificado").reduce((s:any,i:any)=>s+Number(i.monto||0),0);
    return { miembros:inscripciones.length, verificados:inscripciones.filter((i:any)=>i.estado==="verificado").length, pendientes:inscripciones.filter((i:any)=>i.estado==="pendiente").length, total, fondo:total*0.25, porPersona:(total*0.25)/12 };
  },[inscripciones]);

  return <div className="min-h-screen bg-[#FFFBF2] text-stone-900">
    {/* Header */}
    <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-[#FFFBF2]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-800 text-amber-300"><Gift className="h-6 w-6"/></div>
          <div><p className="text-lg font-black leading-none">Dar <span className="text-emerald-800">Sorpresa</span></p><p className="text-xs text-stone-500">Solidaridad mensual · 12 sorpresas el día 1</p></div>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-stone-500">PERIODO</label>
          <input type="month" value={periodo} onChange={e=>setPeriodo(e.target.value)} className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-bold"/>
          <button onClick={cargar} className="rounded-xl border border-stone-300 bg-white p-2.5 hover:bg-stone-50"><RefreshCw className={`h-4 w-4 ${loading?"animate-spin":""}`}/></button>
        </div>
      </div>
      <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-3">
        {([["inscribir","Inscribir miembro",Plus],["miembros",`Miembros (${inscripciones.length})`,Users],["ciclo",`Ciclo y 12 seleccionados (${cicloData?.seleccionados?.length||0}/12)`,Trophy],["informe","Informe día 2",Mail]] as const).map(([k,label,Icon])=>(
          <button key={k} onClick={()=>setTab(k)} className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${tab===k?"bg-emerald-800 text-white":"bg-white text-stone-600 border border-stone-200 hover:border-emerald-700"}`}><Icon className="h-4 w-4"/>{label}</button>
        ))}
      </nav>
    </header>

    {/* Hero */}
    <section className="mx-auto max-w-7xl px-4 pt-6">
      <div className="overflow-hidden rounded-[2rem] bg-emerald-900 text-white shadow-xl">
        <div className="grid md:grid-cols-2">
          <div className="p-6 sm:p-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-emerald-950"><Sparkles className="h-3.5 w-3.5"/> {nombreMes(periodo).toUpperCase()}</span>
            <h1 className="mt-4 text-4xl font-black leading-[1.02] sm:text-5xl">Una sorpresa que llega el día 1, para 12 personas.</h1>
            <p className="mt-4 text-emerald-100">Registra a cada miembro con su capture de depósito, extraemos los datos del comprobante automáticamente y repartimos el <b className="text-amber-300">25% de lo recaudado</b> entre los 12 seleccionados de la lista del día 28.</p>
            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              {[[fechas.lista.split(" ")[0]+" "+fechas.lista.split(" ")[1],"Día 28 · Lista",ListChecks],[fechas.emision.split(" ")[0]+" "+fechas.emision.split(" ")[1],"Día 1 · Emisión",PartyPopper],[fechas.informe.split(" ")[0]+" "+fechas.informe.split(" ")[1],"Día 2 · Informe",Send]].map(([d,t,Icon]:any,i)=>(
                <div key={i} className="rounded-2xl bg-white/10 p-3"><Icon className="mx-auto h-5 w-5 text-amber-300"/><p className="mt-1 font-black">{d}</p><p className="text-[11px] text-emerald-200">{t}</p></div>
              ))}
            </div>
            <p className="mt-4 text-xs text-emerald-200">Lista: {fechas.lista} · Emisión: {fechas.emision} · Informe a {DESTINATARIO_INFORME}: {fechas.informe}</p>
          </div>
          <div className="relative min-h-[260px]"><img src="/images/dar-sorpresa.jpg" alt="Comunidad Dar Sorpresa" className="absolute inset-0 h-full w-full object-cover"/><div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white p-4 text-stone-900 shadow-lg sm:right-auto"><p className="text-xs font-bold text-stone-500">FONDO SORPRESA (25%)</p><p className="text-2xl font-black text-emerald-800">{fmtBs(stats.fondo)}</p><p className="text-xs">{fmtBs(stats.porPersona)} para cada una de las 12 personas</p></div></div>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[[Users,"Miembros inscritos",stats.miembros,"en "+nombreMes(periodo)],[Wallet,"Total recaudado verificado",fmtBs(stats.total),`${stats.verificados} comprobantes verificados`],[Gift,"Fondo sorpresa 25%",fmtBs(stats.fondo),"se reparte entre 12"],[Clock,"Pendientes por verificar",stats.pendientes,"revisa el capture y el monto"]].map(([Icon,t,v,s]:any,i)=>(
          <div key={i} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"><Icon className="h-6 w-6 text-emerald-700"/><p className="mt-3 text-xs font-bold uppercase tracking-wide text-stone-500">{t}</p><p className="mt-1 truncate text-2xl font-black">{v}</p><p className="text-xs text-stone-500">{s}</p></div>
        ))}
      </div>
      {msg && <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">{msg}</div>}
    </section>

    <main className="mx-auto max-w-7xl px-4 py-6 pb-20">
      {tab==="inscribir" && <Formulario periodo={periodo} onDone={()=>{cargar(); setTab("miembros"); setMsg("Miembro inscrito correctamente. Revisa y verifica su comprobante en la pestaña Miembros.");}}/>}
      {tab==="miembros" && <Miembros rows={inscripciones} cargar={cargar} setMsg={setMsg} cicloData={cicloData} periodo={periodo}/>}
      {tab==="ciclo" && <Ciclo periodo={periodo} fechas={fechas} inscripciones={inscripciones} cicloData={cicloData} cargar={cargar} setMsg={setMsg} stats={stats}/>}
      {tab==="informe" && <Informe periodo={periodo} fechas={fechas} inscripciones={inscripciones} cicloData={cicloData} stats={stats} cargar={cargar} setMsg={setMsg}/>}
    </main>
    <footer className="border-t bg-white py-6 text-center text-xs text-stone-500">Dar Sorpresa · El 28 recibimos la lista, el 1 emitimos las 12 sorpresas y el 2 enviamos el informe a {DESTINATARIO_INFORME}</footer>
  </div>;
}

/* ---------------- FORMULARIO + OCR ---------------- */
function Formulario({periodo,onDone}:{periodo:string;onDone:()=>void}){
  const [form,setForm]=useState({cedulaRemitente:"",cedulaRemitido:"",nombreApellido:"",correo:"",telefono:"",parroquia:"",banco:""});
  const [comp,setComp]=useState<DatosComprobante>({...vacio});
  const [textoOcr,setTextoOcr]=useState("");
  const [imagenNombre,setImagenNombre]=useState("");
  const [imagenData,setImagenData]=useState("");
  const [preview,setPreview]=useState("");
  const [ocrEstado,setOcrEstado]=useState("");
  const [ocrProgreso,setOcrProgreso]=useState(0);
  const [guardando,setGuardando]=useState(false);
  const [drag,setDrag]=useState(false);
  const fileRef=useRef<HTMLInputElement>(null);
  const setF=(k:string,v:string)=>setForm(p=>({...p,[k]:v}));
  const setC=(k:string,v:string)=>setComp(p=>({...p,[k]:v}));

  async function procesarArchivo(file:File){
    if(!file.type.startsWith("image/")){ alert("Sube una imagen (JPG, PNG o captura de pantalla)"); return; }
    setImagenNombre(file.name);
    // comprimir
    const dataUrl=await new Promise<string>((res)=>{ const r=new FileReader(); r.onload=()=>res(String(r.result)); r.readAsDataURL(file); });
    const img=new Image(); img.src=dataUrl; await new Promise(r=>img.onload=r);
    const canvas=document.createElement("canvas"); const scale=Math.min(1, 1000/img.width); canvas.width=img.width*scale; canvas.height=img.height*scale;
    canvas.getContext("2d")!.drawImage(img,0,0,canvas.width,canvas.height);
    const comprimida=canvas.toDataURL("image/jpeg",0.75);
    setPreview(comprimida); setImagenData(comprimida);
    // OCR
    setOcrEstado("Leyendo el capture con OCR en español…"); setOcrProgreso(0);
    try{
      const Tesseract=(await import("tesseract.js")).default;
      const result=await Tesseract.recognize(comprimida,"spa",{logger:(m:any)=>{ if(m.status==="recognizing text") setOcrProgreso(Math.round(m.progress*100)); }});
      const texto=result.data.text||"";
      setTextoOcr(texto);
      const datos=extraerDatos(texto); setComp(datos);
      const encontrados=Object.values(datos).filter(Boolean).length;
      setOcrEstado(encontrados? `OCR listo: detectamos ${encontrados} de 9 datos. Revisa y corrige antes de guardar.` : "El OCR no detectó datos claros. Pega el texto del comprobante abajo o completa los campos manualmente.");
    }catch(e){ setOcrEstado("No se pudo ejecutar el OCR en este navegador. Pega el texto del comprobante o completa los datos manualmente."); }
  }
  function extraerDeTexto(){ const d=extraerDatos(textoOcr); setComp(d); setOcrEstado(`Datos extraídos del texto: ${Object.values(d).filter(Boolean).length} de 9 campos detectados.`); }

  async function submit(e:React.FormEvent){
    e.preventDefault(); setGuardando(true);
    const res=await fetch("/api/inscripciones",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,periodo,imagenNombre,imagenData,textoOcr,...comp,celularOrigen:ultimos4Celular(comp.celularOrigen),monto:comp.monto||"0"})});
    setGuardando(false);
    if(!res.ok){ const j=await res.json(); alert(j.error||"Error al guardar"); return; }
    onDone();
  }

  return <form onSubmit={submit} className="grid gap-5 lg:grid-cols-5">
    <section className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm lg:col-span-2">
      <h2 className="flex items-center gap-2 text-xl font-black"><Users className="text-emerald-700"/> Datos del miembro</h2>
      <p className="mt-1 text-sm text-stone-500">Cada persona que se inscribe queda almacenada en la base de datos del ciclo {nombreMes(periodo)}.</p>
      <div className="mt-5 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div><label className={lbl}>Cédula del remitente *</label><input required value={form.cedulaRemitente} onChange={e=>setF("cedulaRemitente",e.target.value)} placeholder="V-12345678" className={inp}/></div>
          <div><label className={lbl}>Cédula del remitido *</label><input required value={form.cedulaRemitido} onChange={e=>setF("cedulaRemitido",e.target.value)} placeholder="V-87654321" className={inp}/></div>
        </div>
        <div><label className={lbl}>Nombre y apellido *</label><input required value={form.nombreApellido} onChange={e=>setF("nombreApellido",e.target.value)} placeholder="Ej: María González" className={inp}/></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className={lbl}>Correo electrónico *</label><input required type="email" value={form.correo} onChange={e=>setF("correo",e.target.value)} placeholder="correo@gmail.com" className={inp}/></div>
          <div><label className={lbl}>Teléfono *</label><input required value={form.telefono} onChange={e=>setF("telefono",e.target.value)} placeholder="0412-1234567" className={inp}/></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className={lbl}>Parroquia *</label><input required list="parroquias" value={form.parroquia} onChange={e=>setF("parroquia",e.target.value)} placeholder="Selecciona o escribe" className={inp}/><datalist id="parroquias">{PARROQUIAS.map(p=><option key={p} value={p}/>)}</datalist></div>
          <div><label className={lbl}>Banco que usa *</label><select required value={form.banco} onChange={e=>setF("banco",e.target.value)} className={inp}><option value="">Seleccionar banco…</option>{BANCOS.map(b=><option key={b}>{b}</option>)}</select></div>
        </div>
      </div>
      <div className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900"><b>¿Cómo funciona?</b><br/>1. Sube el capture · 2. Verificamos referencia y monto · 3. El 28 cargamos la lista de 12 · 4. El 1 emitimos y el 2 informamos.</div>
      <button disabled={guardando} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-800 py-3.5 font-black text-white hover:bg-emerald-900 disabled:opacity-60"><ShieldCheck className="h-5 w-5"/>{guardando?"Guardando…":"Guardar inscripción"}</button>
    </section>

    <section className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm lg:col-span-3">
      <h2 className="flex items-center gap-2 text-xl font-black"><ScanText className="text-emerald-700"/> Capture del depósito</h2>
      <p className="mt-1 text-sm text-stone-500">Sube la imagen en el recuadro y extraemos: referencia, fecha y hora, identificación, bancos, monto y concepto. Del celular de origen <b>solo tomamos los últimos 4 números</b>.</p>

      <div onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false); const f=e.dataTransfer.files?.[0]; if(f) procesarArchivo(f);}} onClick={()=>fileRef.current?.click()} className={`mt-5 cursor-pointer rounded-3xl border-2 border-dashed p-5 text-center transition ${drag?"border-emerald-600 bg-emerald-50":"border-stone-300 bg-stone-50 hover:border-emerald-600"}`}>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e=>{const f=e.target.files?.[0]; if(f) procesarArchivo(f);}}/>
        {preview ? <img src={preview} alt="Capture del depósito" className="mx-auto max-h-72 rounded-2xl object-contain shadow"/> : <><UploadCloud className="mx-auto h-12 w-12 text-emerald-700"/><p className="mt-2 font-black">Arrastra aquí el capture o haz clic para subirlo</p><p className="text-xs text-stone-500">Pago móvil, transferencia o depósito · JPG / PNG</p></>}
        {imagenNombre && <p className="mt-2 flex items-center justify-center gap-1 text-xs font-semibold text-stone-500"><ImageIcon className="h-3.5 w-3.5"/>{imagenNombre} — clic para reemplazar</p>}
      </div>
      {ocrEstado && <div className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{ocrEstado} {ocrProgreso>0 && ocrProgreso<100 && <b>{ocrProgreso}%</b>}{ocrProgreso>0&&ocrProgreso<100&&<div className="mt-1 h-2 rounded-full bg-emerald-100"><div className="h-2 rounded-full bg-emerald-700" style={{width:ocrProgreso+"%"}}/></div>}</div>}

      <div className="mt-4">
        <label className={lbl}>Texto del comprobante (OCR — puedes pegar o corregir)</label>
        <textarea value={textoOcr} onChange={e=>setTextoOcr(e.target.value)} rows={5} placeholder="Aquí aparecerá el texto leído del capture…" className={inp}/>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" onClick={extraerDeTexto} className="flex items-center gap-1 rounded-full bg-emerald-800 px-4 py-2 text-xs font-black text-white"><ScanText className="h-3.5 w-3.5"/> Extraer datos del texto</button>
          <button type="button" onClick={()=>{setTextoOcr(TEXTO_EJEMPLO); setComp(extraerDatos(TEXTO_EJEMPLO));}} className="flex items-center gap-1 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-black"><ClipboardPaste className="h-3.5 w-3.5"/> Probar con texto de ejemplo</button>
        </div>
      </div>

      <h3 className="mt-6 font-black">Datos extraídos del comprobante</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {([["referencia","N° de referencia","000123456789"],["fechaHora","Fecha y hora","15/06/2026 10:32 AM"],["celularOrigen","Celular de origen (últimos 4)","4567"],["celularDestino","N° celular de destino","04147654321"],["identificacionReceptor","Identificación del receptor","V-12345678"],["concepto","Concepto","Aporte Dar Sorpresa"]] as const).map(([k,t,ph])=>(
          <div key={k}><label className={lbl}>{t}</label><input value={(comp as any)[k]} onChange={e=>setC(k, k==="celularOrigen" ? ultimos4Celular(e.target.value) : e.target.value)} placeholder={ph} inputMode={k==="celularOrigen"?"numeric":undefined} maxLength={k==="celularOrigen"?4:undefined} className={inp}/>{k==="celularOrigen" && <p className="mt-1 text-[11px] font-semibold text-emerald-700">Solo se guardan los últimos 4 números. Ej: 0412-1234567 → 4567</p>}</div>
        ))}
        <div><label className={lbl}>Banco emisor</label><select value={comp.bancoEmisor} onChange={e=>setC("bancoEmisor",e.target.value)} className={inp}><option value="">Seleccionar…</option>{BANCOS.map(b=><option key={b}>{b}</option>)}</select></div>
        <div><label className={lbl}>Banco receptor</label><select value={comp.bancoReceptor} onChange={e=>setC("bancoReceptor",e.target.value)} className={inp}><option value="">Seleccionar…</option>{BANCOS.map(b=><option key={b}>{b}</option>)}</select></div>
        <div className="sm:col-span-2"><label className={lbl}>Monto de la operación (Bs.)</label><input type="number" step="0.01" min="0" value={comp.monto} onChange={e=>setC("monto",e.target.value)} placeholder="850.00" className={`${inp} text-lg font-black`}/><p className="mt-1 text-xs text-stone-500">Este monto suma al total recaudado cuando el comprobante sea verificado.</p></div>
      </div>
    </section>
  </form>;
}

/* ---------------- MIEMBROS ---------------- */
function Miembros({rows,cargar,setMsg,cicloData,periodo}:{rows:any[];cargar:()=>void;setMsg:(s:string)=>void;cicloData:any;periodo:string}){
  const [q,setQ]=useState(""); const [filtro,setFiltro]=useState("todos"); const [detalle,setDetalle]=useState<any>(null);
  const filtrados=rows.filter(r=> (filtro==="todos"||r.estado===filtro) && JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
  async function patch(id:number,body:any){ await fetch(`/api/inscripciones/${id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}); cargar(); }
  async function borrar(id:number){ if(confirm("¿Eliminar esta inscripción?")){ await fetch(`/api/inscripciones/${id}`,{method:"DELETE"}); cargar(); } }
  async function seed(){ await fetch("/api/ciclos",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"seed",periodo})}); cargar(); setMsg("Datos de demostración cargados para "+nombreMes(periodo)+"."); }
  function csv(){
    const head="Cedula remitente,Cedula remitido,Nombre,Correo,Telefono,Parroquia,Banco,Referencia,Monto,Estado\n";
    const body=filtrados.map(r=>[r.cedulaRemitente,r.cedulaRemitido,r.nombreApellido,r.correo,r.telefono,r.parroquia,r.banco,r.referencia||"",r.monto,r.estado].map((v:any)=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\n");
    const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([head+body],{type:"text/csv"})); a.download=`dar-sorpresa-${periodo}.csv`; a.click();
  }
  return <section className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-black">Miembros y comprobantes</h2>
      <div className="flex flex-wrap gap-2">
        <button onClick={csv} className="flex items-center gap-1 rounded-full border border-stone-300 px-4 py-2 text-xs font-black"><Download className="h-4 w-4"/> Exportar CSV</button>
        {rows.length===0 && <button onClick={seed} className="rounded-full bg-amber-400 px-4 py-2 text-xs font-black text-emerald-950">Cargar datos de demostración</button>}
      </div>
    </div>
    <div className="mt-4 flex flex-wrap gap-2">
      <div className="relative flex-1 min-w-[220px]"><Search className="absolute left-3 top-3 h-4 w-4 text-stone-400"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar por nombre, cédula, referencia, banco, parroquia…" className={`${inp} pl-9`}/></div>
      {["todos","pendiente","verificado","rechazado"].map(f=><button key={f} onClick={()=>setFiltro(f)} className={`rounded-full px-4 py-2 text-xs font-black capitalize ${filtro===f?"bg-emerald-800 text-white":"bg-stone-100"}`}>{f}</button>)}
    </div>
    {filtrados.length===0 ? <div className="py-16 text-center text-stone-500"><Users className="mx-auto h-10 w-10 text-stone-300"/><p className="mt-2 font-bold">Aún no hay miembros en este periodo.</p><p className="text-sm">Inscribe al primero o carga los datos de demostración.</p></div> :
    <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm">
      <thead><tr className="border-b text-xs uppercase text-stone-500"><th className="py-2 pr-3">Miembro</th><th className="pr-3">Cédulas R → R</th><th className="pr-3">Parroquia / Banco</th><th className="pr-3">Referencia</th><th className="pr-3">Monto</th><th className="pr-3">Estado</th><th>Acciones</th></tr></thead>
      <tbody>{filtrados.map(r=><tr key={r.id} className="border-b last:border-0 hover:bg-amber-50/50">
        <td className="py-3 pr-3"><b>{r.nombreApellido}</b><br/><span className="text-xs text-stone-500">{r.correo} · {r.telefono}</span></td>
        <td className="pr-3 text-xs">{r.cedulaRemitente}<br/>→ {r.cedulaRemitido}</td>
        <td className="pr-3 text-xs">{r.parroquia}<br/>{r.banco}</td>
        <td className="pr-3 text-xs">{r.referencia||"—"}<br/><span className="text-stone-500">{r.fechaHora||""}</span></td>
        <td className="pr-3 font-black">{fmtBs(Number(r.monto||0))}</td>
        <td className="pr-3"><span className={`rounded-full px-2.5 py-1 text-[11px] font-black ${r.estado==="verificado"?"bg-emerald-100 text-emerald-800":r.estado==="rechazado"?"bg-red-100 text-red-700":"bg-amber-100 text-amber-800"}`}>{r.estado}</span></td>
        <td><div className="flex gap-1">
          <button title="Ver detalle" onClick={()=>setDetalle(r)} className="rounded-lg bg-stone-100 p-2"><Eye className="h-4 w-4"/></button>
          <button title="Verificar" onClick={()=>patch(r.id,{estado:"verificado"})} className="rounded-lg bg-emerald-100 p-2 text-emerald-800"><CheckCircle2 className="h-4 w-4"/></button>
          <button title="Rechazar" onClick={()=>patch(r.id,{estado:"rechazado"})} className="rounded-lg bg-red-50 p-2 text-red-600"><XCircle className="h-4 w-4"/></button>
          <button title="Eliminar" onClick={()=>borrar(r.id)} className="rounded-lg bg-stone-100 p-2 text-stone-500"><Trash2 className="h-4 w-4"/></button>
        </div></td></tr>)}</tbody></table></div>}

    {detalle && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={()=>setDetalle(null)}>
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6" onClick={e=>e.stopPropagation()}>
        <div className="flex items-start justify-between"><h3 className="text-xl font-black">{detalle.nombreApellido}</h3><button onClick={()=>setDetalle(null)}><XCircle className="h-6 w-6"/></button></div>
        {detalle.imagenData ? <img src={detalle.imagenData} alt="Capture" className="mt-4 max-h-80 w-full rounded-2xl object-contain bg-stone-100"/> : <div className="mt-4 rounded-2xl bg-stone-100 p-6 text-center text-sm text-stone-500">Sin imagen de capture almacenada ({detalle.imagenNombre||"sin archivo"})</div>}
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          {[["Cédula remitente",detalle.cedulaRemitente],["Cédula remitido",detalle.cedulaRemitido],["Correo",detalle.correo],["Teléfono",detalle.telefono],["Parroquia",detalle.parroquia],["Banco que usa",detalle.banco],["Referencia",detalle.referencia],["Fecha y hora",detalle.fechaHora],["Celular origen (últimos 4)",detalle.celularOrigen ? ultimos4Celular(detalle.celularOrigen) : ""],["Celular destino",detalle.celularDestino],["ID receptor",detalle.identificacionReceptor],["Banco emisor",detalle.bancoEmisor],["Banco receptor",detalle.bancoReceptor],["Monto",fmtBs(Number(detalle.monto||0))],["Concepto",detalle.concepto],["Estado",detalle.estado]].map(([k,v])=><div key={k} className="rounded-xl bg-stone-50 p-3"><p className="text-[11px] font-bold uppercase text-stone-500">{k}</p><p className="font-semibold">{v||"—"}</p></div>)}
        </div>
        {detalle.textoOcr && <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-stone-900 p-4 text-xs text-stone-100">{detalle.textoOcr}</pre>}
      </div></div>}
  </section>;
}

/* ---------------- CICLO ---------------- */
function Ciclo({periodo,fechas,inscripciones,cicloData,cargar,setMsg,stats}:{periodo:string;fechas:any;inscripciones:any[];cicloData:any;cargar:()=>void;setMsg:(s:string)=>void;stats:any}){
  const sels=cicloData?.seleccionados||[];
  const [listaTexto,setListaTexto]=useState("");
  const [elegido,setElegido]=useState("");
  async function post(body:any){ const r=await fetch("/api/ciclos",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({periodo,...body})}); const j=await r.json(); if(!r.ok){alert(j.error||"Error"); return;} cargar(); return j; }
  function parseLista(){
    const items:any[]=[];
    for(const linea of listaTexto.split("\n").map(l=>l.trim()).filter(Boolean)){
      const cedMatch=linea.match(/[VEJ]-?\d{6,9}/i);
      const ced=cedMatch?cedMatch[0].toUpperCase():"";
      const encontrado=inscripciones.find(i=>[i.cedulaRemitido,i.cedulaRemitente].some((c:string)=>c.replace(/\D/g,"")===ced.replace(/\D/g,"")&&ced));
      if(encontrado) items.push({nombreApellido:encontrado.nombreApellido,cedula:encontrado.cedulaRemitido,parroquia:encontrado.parroquia,banco:encontrado.banco,telefono:encontrado.telefono,correo:encontrado.correo,inscripcionId:encontrado.id});
      else { const nombre=linea.replace(cedMatch?.[0]||"","").replace(/[,\-–;]+$/,"").replace(/^[,\-–;\s]+/,"").trim(); items.push({nombreApellido:nombre||linea,cedula:ced||linea}); }
    }
    return items;
  }
  async function cargarLista(){ const items=parseLista(); if(!items.length){alert("Pega la lista del día 28: una persona por línea (nombre y/o cédula)");return;} await post({action:"add_seleccionados",items}); setListaTexto(""); setMsg(`Lista del 28 cargada: ${sels.length+items.length} de 12 seleccionados.`); }
  async function agregarUno(){ const ins=inscripciones.find(i=>String(i.id)===elegido); if(!ins) return; await post({action:"add_seleccionados",items:[{nombreApellido:ins.nombreApellido,cedula:ins.cedulaRemitido,parroquia:ins.parroquia,banco:ins.banco,telefono:ins.telefono,correo:ins.correo,inscripcionId:ins.id}]}); }
  async function emitir(){ if(confirm(`¿Emitir las 12 sorpresas el día 1 por ${fmtBs(stats.porPersona)} cada una?`)){ await post({action:"emitir"}); setMsg("¡Sorpresas emitidas! El día 2 envía el informe desde la pestaña Informe."); } }

  return <div className="grid gap-5 lg:grid-cols-5">
    <section className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm lg:col-span-2">
      <h2 className="flex items-center gap-2 text-xl font-black"><CalendarClock className="text-emerald-700"/> Ciclo {nombreMes(periodo)}</h2>
      <div className="mt-5 space-y-3">
        {[["28",fechas.lista,"Recibimos la lista de las 12 personas",cicloData?.ciclo?.listaRecibidaEn],["1",fechas.emision,"Emitimos las 12 Dar Sorpresa",cicloData?.ciclo?.emitidoEn],["2",fechas.informe,`Informe a ${DESTINATARIO_INFORME}`,cicloData?.ciclo?.informeEnviadoEn]].map(([d,f,t,done]:any,i)=>(
          <div key={i} className="flex gap-3 rounded-2xl border border-stone-200 p-4"><div className={`grid h-11 w-11 shrink-0 place-items-center rounded-full font-black ${done?"bg-emerald-800 text-white":"bg-amber-100 text-amber-800"}`}>{done?<CheckCircle2 className="h-5 w-5"/>:d}</div><div><p className="font-black">{t}</p><p className="text-sm text-stone-500">{f} {done?"· ✓ registrado":""}</p></div></div>
        ))}
      </div>
      <div className="mt-5 rounded-2xl bg-emerald-900 p-5 text-white">
        <p className="text-xs font-bold text-emerald-300">CÁLCULO DEL REPARTO</p>
        <div className="mt-3 space-y-2 text-sm"><div className="flex justify-between"><span>Total recaudado verificado</span><b>{fmtBs(stats.total)}</b></div><div className="flex justify-between"><span>Fondo sorpresa (25%)</span><b className="text-amber-300">{fmtBs(stats.fondo)}</b></div><div className="flex justify-between border-t border-white/20 pt-2"><span>Para cada seleccionado (÷12)</span><b className="text-lg">{fmtBs(stats.porPersona)}</b></div></div>
      </div>
      <h3 className="mt-6 font-black">Cargar la lista del día 28</h3>
      <p className="mt-1 text-xs text-stone-500">Pega una persona por línea. Si la cédula coincide con un miembro inscrito, completamos sus datos automáticamente.</p>
      <textarea value={listaTexto} onChange={e=>setListaTexto(e.target.value)} rows={6} placeholder={"María González V-20145896\nV-22314560 Ana Pérez\nJosé Rodríguez, V-19456210"} className={`${inp} mt-2`}/>
      <button onClick={cargarLista} className="mt-2 w-full rounded-xl bg-emerald-800 py-3 font-black text-white">Cargar lista (máx. 12)</button>
      <div className="mt-4 flex gap-2"><select value={elegido} onChange={e=>setElegido(e.target.value)} className={inp}><option value="">O elige un miembro inscrito…</option>{inscripciones.map(i=><option key={i.id} value={i.id}>{i.nombreApellido} — {i.cedulaRemitido}</option>)}</select><button onClick={agregarUno} className="shrink-0 rounded-xl bg-amber-400 px-4 font-black text-emerald-950">Añadir</button></div>
      <button onClick={emitir} disabled={sels.length!==12} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 py-3.5 font-black text-emerald-950 disabled:opacity-40"><PartyPopper className="h-5 w-5"/> Emitir las 12 sorpresas (día 1)</button>
      {sels.length!==12 && <p className="mt-2 text-center text-xs text-stone-500">Faltan {12-sels.length} personas para poder emitir.</p>}
    </section>

    <section className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm lg:col-span-3">
      <h2 className="font-black text-xl">Las 12 personas seleccionadas</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {Array.from({length:12}).map((_,i)=>{ const s=sels[i]; return s ? (
          <div key={s.id} className="rounded-3xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-start justify-between"><span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-800 font-black text-white">{i+1}</span><button onClick={()=>post({action:"remove_seleccionado",id:s.id})} className="text-stone-400 hover:text-red-600"><Trash2 className="h-4 w-4"/></button></div>
            <p className="mt-2 font-black">{s.nombreApellido}</p><p className="text-xs text-stone-600">{s.cedula} · {s.parroquia||""}<br/>{s.banco||""} · {s.telefono||""}</p>
            <div className="mt-3 flex items-center justify-between"><b className="text-emerald-800">{fmtBs(Number(s.montoAsignado||stats.porPersona))}</b>
            <button onClick={()=>post({action:"toggle_pago",id:s.id})} className={`rounded-full px-3 py-1.5 text-[11px] font-black ${s.estadoPago==="entregado"?"bg-emerald-800 text-white":"bg-white border border-stone-300"}`}>{s.estadoPago==="entregado"?"✓ Entregada":"Marcar entregada"}</button></div>
          </div>) : (
          <div key={i} className="grid min-h-[132px] place-items-center rounded-3xl border-2 border-dashed border-stone-200 text-center text-stone-400"><div><Gift className="mx-auto h-6 w-6"/><p className="text-xs font-bold">Cupo {i+1} esperando la lista del 28</p></div></div>);})}
      </div>
    </section>
  </div>;
}

/* ---------------- INFORME ---------------- */
function Informe({periodo,fechas,inscripciones,cicloData,stats,cargar,setMsg}:{periodo:string;fechas:any;inscripciones:any[];cicloData:any;stats:any;cargar:()=>void;setMsg:(s:string)=>void}){
  const sels=cicloData?.seleccionados||[];
  const contenido=useMemo(()=>{
    const lineas=sels.map((s:any,i:number)=>`${String(i+1).padStart(2,"0")}. ${s.nombreApellido} — ${s.cedula} — ${s.parroquia||""} — ${s.banco||""} — ${fmtBs(Number(s.montoAsignado||stats.porPersona))} — ${s.estadoPago}`);
    return `INFORME MENSUAL — DAR SORPRESA
Periodo: ${nombreMes(periodo)}
Fecha del informe: ${fechas.informe} (día 2)
Destinatario: ${DESTINATARIO_INFORME}

RESUMEN DEL CICLO
- Miembros inscritos: ${inscripciones.length}
- Comprobantes verificados: ${stats.verificados}
- Total recaudado verificado: ${fmtBs(stats.total)}
- Fondo Dar Sorpresa (25%): ${fmtBs(stats.fondo)}
- Monto por persona (12 seleccionados): ${fmtBs(stats.porPersona)}
- Lista recibida: ${fechas.lista} (día 28)
- Sorpresas emitidas: ${fechas.emision} (día 1)

LAS 12 PERSONAS SELECCIONADAS
${lineas.length?lineas.join("\n"):"(Aún no se ha cargado la lista del día 28)"}

DETALLE DE COMPROBANTES VERIFICADOS
${inscripciones.filter((i:any)=>i.estado==="verificado").map((i:any)=>`- ${i.nombreApellido} | Ref. ${i.referencia||"s/n"} | ${i.bancoEmisor||i.banco} → ${i.bancoReceptor||""} | ${fmtBs(Number(i.monto||0))} | ${i.concepto||""}`).join("\n")||"(Sin comprobantes verificados)"}

Generado por el sistema Dar Sorpresa.`;
  },[periodo,sels,inscripciones,stats,fechas]);
  const asunto=`Informe Dar Sorpresa — ${nombreMes(periodo)} — 12 sorpresas emitidas`;
  async function enviar(){
    await fetch("/api/ciclos",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({periodo,action:"enviar_informe",asunto,contenido})});
    cargar(); setMsg(`Informe registrado para ${DESTINATARIO_INFORME}. Se abrió tu correo para completar el envío el ${fechas.informe}.`);
    window.location.href=`mailto:${DESTINATARIO_INFORME}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(contenido)}`;
  }
  return <section className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="flex items-center gap-2 text-xl font-black"><FileText className="text-emerald-700"/> Informe del día 2</h2><p className="mt-1 text-sm text-stone-500">Se envía el {fechas.informe} a <b>{DESTINATARIO_INFORME}</b> con el resumen del ciclo y las 12 sorpresas.</p></div>
      <div className="flex gap-2">
        <button onClick={()=>window.print()} className="rounded-full border border-stone-300 px-4 py-2 text-xs font-black">Imprimir / PDF</button>
        <button onClick={enviar} className="flex items-center gap-2 rounded-full bg-emerald-800 px-5 py-2.5 text-sm font-black text-white"><Send className="h-4 w-4"/> Enviar a {DESTINATARIO_INFORME}</button>
      </div>
    </div>
    <pre className="mt-5 whitespace-pre-wrap rounded-3xl bg-stone-900 p-6 font-mono text-sm leading-relaxed text-stone-100">{contenido}</pre>
    <h3 className="mt-6 font-black">Informes registrados</h3>
    {(cicloData?.informes||[]).length===0 ? <p className="mt-2 text-sm text-stone-500">Todavía no se ha enviado el informe de este periodo.</p> :
    <div className="mt-3 space-y-2">{cicloData.informes.map((inf:any)=><div key={inf.id} className="flex flex-wrap justify-between gap-2 rounded-2xl bg-stone-50 p-4 text-sm"><span><b>{inf.asunto}</b><br/><span className="text-xs text-stone-500">Para {inf.destinatario} · {new Date(inf.createdAt).toLocaleString("es-VE")}</span></span><span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800">{inf.estado}</span></div>)}</div>}
  </section>;
}
