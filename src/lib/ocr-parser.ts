export type DatosComprobante = {
  referencia:string; fechaHora:string; celularOrigen:string; celularDestino:string;
  identificacionReceptor:string; bancoEmisor:string; bancoReceptor:string; monto:string; concepto:string;
};
export const vacio: DatosComprobante = { referencia:"", fechaHora:"", celularOrigen:"", celularDestino:"", identificacionReceptor:"", bancoEmisor:"", bancoReceptor:"", monto:"", concepto:"" };

/** Del número celular de origen solo se toman / guardan los últimos 4 números. */
export function ultimos4Celular(valor?: string | null): string {
  const digitos = String(valor ?? "").replace(/\D/g, "");
  return digitos.slice(-4);
}

const BANCOS_KEYS: [RegExp,string][] = [
  [/venezuela/i,"Banco de Venezuela"],[/banesco/i,"Banesco"],[/mercantil/i,"Banco Mercantil"],[/provincial|bbva/i,"BBVA Provincial"],
  [/bancamiga/i,"Bancamiga"],[/\bbnc\b|nacional de cr[eé]dito/i,"Banco Nacional de Crédito (BNC)"],[/tesoro/i,"Banco del Tesoro"],
  [/exterior/i,"Banco Exterior"],[/caribe|bancaribe/i,"Bancaribe"],[/fondo com[uú]n|\bbfc\b/i,"Banco Fondo Común (BFC)"],
  [/venezolano de cr[eé]dito/i,"Venezolano de Crédito"],[/banplus/i,"Banplus"],[/bicentenario/i,"Banco Bicentenario"],[/plaza/i,"Banco Plaza"],[/activo/i,"Banco Activo"],
];
function bancoDe(texto:string){ for(const [re,n] of BANCOS_KEYS) if(re.test(texto)) return n; return ""; }
function buscar(texto:string, patrones:RegExp[]){ for(const p of patrones){ const m=texto.match(p); if(m) return (m[1]||m[0]).trim().replace(/\s+/g," "); } return ""; }

export function extraerDatos(textoRaw:string): DatosComprobante {
  const texto = (textoRaw||"").replace(/\r/g,"");
  const lineas = texto.split("\n").map(l=>l.trim()).filter(Boolean);
  // referencia: 6-20 digitos cerca de palabra referencia
  let referencia = buscar(texto, [/referencia[:\s#]*([0-9]{6,20})/i, /ref\.?[:\s#]*([0-9]{6,20})/i, /n[°ºo\.]*\s*de\s*operaci[oó]n[:\s#]*([0-9]{6,20})/i, /operaci[oó]n[:\s#]*([0-9]{6,20})/i]);
  if(!referencia){ const cand=texto.match(/\b\d{10,18}\b/); if(cand) referencia=cand[0]; }
  // fecha y hora
  let fechaHora = buscar(texto, [/(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}\s*(?:a las\s*)?\d{1,2}:\d{2}(?::\d{2})?\s*(?:a\.?m\.?|p\.?m\.?)?)/i, /(\d{1,2}\s+de\s+\w+\s+de\s+\d{4}[^\n]{0,20}?\d{1,2}:\d{2}[^\n]{0,10})/i, /fecha[:\s]*([^\n]{6,30})/i]);
  // telefonos venezolanos 04xx
  const telefonos = [...texto.matchAll(/\b(04\d{2}[\s\-]?\d{3}[\s\-]?\d{4}|04\d{9})\b/g)].map(m=>m[1].replace(/[\s\-]/g,""));
  const uniqTel=[...new Set(telefonos)];
  let celularOrigen = buscar(texto, [/(?:origen|desde|emisor|remitente|ordenante)[:\s]*?(04\d{2}[\s\-]?\d{7})/i, /(?:tel[eé]fono|celular)\s*(?:origen)?[:\s]*?(04\d{2}[\s\-]?\d{7})/i]);
  let celularDestino = buscar(texto, [/(?:destino|para|receptor|beneficiario|destinatario)[:\s]*?(04\d{2}[\s\-]?\d{7})/i]);
  celularOrigen=celularOrigen.replace(/[\s\-]/g,""); celularDestino=celularDestino.replace(/[\s\-]/g,"");
  if(!celularOrigen && uniqTel[0]) celularOrigen=uniqTel[0];
  if(!celularDestino && uniqTel[1]) celularDestino=uniqTel[1];
  if(celularOrigen && celularOrigen===celularDestino && uniqTel[1]) celularDestino=uniqTel[1];
  // Solo se toman los últimos 4 números del celular de origen
  celularOrigen = ultimos4Celular(celularOrigen);
  // identificacion receptor V- / E- / J-
  const identificacionReceptor = buscar(texto, [/(?:identificaci[oó]n|c[eé]dula|documento)[^\n]{0,25}?([VEJPGvejpg][\-\s]?\d{6,9})/i, /\b([VEJ]-?\d{7,8})\b/]);
  // bancos emisor / receptor por contexto de linea
  let bancoEmisor="", bancoReceptor="";
  for(const l of lineas){
    if(/emisor|origen|desde|ordenante/i.test(l) && bancoDe(l)) bancoEmisor=bancoEmisor||bancoDe(l);
    if(/receptor|destino|beneficiario|destinatario/i.test(l) && bancoDe(l)) bancoReceptor=bancoReceptor||bancoDe(l);
  }
  const bancosEnTexto = BANCOS_KEYS.filter(([re])=>re.test(texto)).map(([,n])=>n);
  if(!bancoEmisor && bancosEnTexto[0]) bancoEmisor=bancosEnTexto[0];
  if(!bancoReceptor && bancosEnTexto[1]) bancoReceptor=bancosEnTexto[1];
  // monto: Bs. 1.250,50
  let montoRaw = buscar(texto, [/(?:monto|total|importe)[:\s]*(?:Bs\.?|VES)?\s*([\d\.]{1,12},\d{2})/i, /(?:Bs\.?|VES)\s*([\d\.]{1,12},\d{2})/i, /(?:monto|total)[:\s]*([\d]{1,9}(?:\.\d{2})?)/i]);
  let monto="";
  if(montoRaw){ monto = montoRaw.includes(",") ? montoRaw.replace(/\./g,"").replace(",",".") : montoRaw; }
  // concepto
  let concepto = buscar(texto, [/concepto[:\s]*([^\n]{3,80})/i, /motivo[:\s]*([^\n]{3,80})/i, /descripci[oó]n[:\s]*([^\n]{3,80})/i]);
  if(concepto) concepto=concepto.replace(/\s{2,}/g," ").slice(0,80);
  return { referencia, fechaHora, celularOrigen, celularDestino, identificacionReceptor: identificacionReceptor.toUpperCase(), bancoEmisor, bancoReceptor, monto, concepto };
}

export const TEXTO_EJEMPLO = `Pago Móvil — Banco de Venezuela
Referencia: 000123456789
Fecha: 15/06/2026 10:32 AM
Teléfono origen: 0412-1234567
Teléfono destino: 0414-7654321
Identificación receptor: V-12345678
Banco emisor: Banco de Venezuela
Banco receptor: Banesco
Monto: Bs. 850,00
Concepto: Aporte Dar Sorpresa junio`;
