export const BANCOS = [
  "Banco de Venezuela","Banesco","Banco Mercantil","BBVA Provincial","Bancamiga","Banco Nacional de Crédito (BNC)",
  "Banco del Tesoro","Banco Exterior","Bancaribe","Banco Fondo Común (BFC)","Venezolano de Crédito","Banplus",
  "Banco Bicentenario","Banco Plaza","Banco Activo","Banco Sofitasa","100% Banco","Banco Agrícola de Venezuela","Mi Banco","Otro"
];
export const PARROQUIAS = [
  "Altagracia","Antímano","Candelaria","Caricuao","Catedral","Coche","El Junquito","El Paraíso","El Recreo","El Valle",
  "La Pastora","La Vega","Macarao","San Agustín","San Bernardino","San José","San Juan","San Pedro","Santa Rosalía","Sucre (Catia)",
  "23 de Enero","Santa Teresa","Chacao","Baruta — Nuestra Señora del Rosario","El Hatillo","Petare","La Dolorita","Leoncio Martínez",
  "Mariches","Caucagüita","Otra parroquia"
];
export const DESTINATARIO_INFORME = "lochitaclub@gmail.com";
export function periodoActual(d = new Date()){ return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; }
export function nombreMes(periodo:string){
  const [y,m]=periodo.split("-").map(Number);
  const meses=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
  return `${meses[(m||1)-1]} ${y}`;
}
export function fmtBs(n:number){ return new Intl.NumberFormat("es-VE",{style:"currency",currency:"VES",minimumFractionDigits:2}).format(n||0); }
