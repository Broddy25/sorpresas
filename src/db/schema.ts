import { pgTable, serial, text, integer, numeric, timestamp, boolean } from "drizzle-orm/pg-core";

export const inscripciones = pgTable("inscripciones", {
  id: serial("id").primaryKey(),
  cedulaRemitente: text("cedula_remitente").notNull(),
  cedulaRemitido: text("cedula_remitido").notNull(),
  nombreApellido: text("nombre_apellido").notNull(),
  correo: text("correo").notNull(),
  telefono: text("telefono").notNull(),
  parroquia: text("parroquia").notNull(),
  banco: text("banco").notNull(),
  periodo: text("periodo").notNull(), // YYYY-MM
  // comprobante
  imagenNombre: text("imagen_nombre"),
  imagenData: text("imagen_data"),
  textoOcr: text("texto_ocr"),
  referencia: text("referencia"),
  fechaHora: text("fecha_hora"),
  celularOrigen: text("celular_origen"),
  celularDestino: text("celular_destino"),
  identificacionReceptor: text("identificacion_receptor"),
  bancoEmisor: text("banco_emisor"),
  bancoReceptor: text("banco_receptor"),
  monto: numeric("monto", { precision: 14, scale: 2 }).notNull().default("0"),
  concepto: text("concepto"),
  estado: text("estado").notNull().default("pendiente"), // pendiente | verificado | rechazado
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const ciclos = pgTable("ciclos", {
  id: serial("id").primaryKey(),
  periodo: text("periodo").notNull().unique(),
  estado: text("estado").notNull().default("recaudando"), // recaudando | lista_recibida | emitido | informado
  totalRecaudado: numeric("total_recaudado", { precision: 14, scale: 2 }).notNull().default("0"),
  fondoSorpresa: numeric("fondo_sorpresa", { precision: 14, scale: 2 }).notNull().default("0"),
  montoPorPersona: numeric("monto_por_persona", { precision: 14, scale: 2 }).notNull().default("0"),
  listaRecibidaEn: timestamp("lista_recibida_en"),
  emitidoEn: timestamp("emitido_en"),
  informeEnviadoEn: timestamp("informe_enviado_en"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const seleccionados = pgTable("seleccionados", {
  id: serial("id").primaryKey(),
  cicloId: integer("ciclo_id").notNull(),
  inscripcionId: integer("inscripcion_id"),
  nombreApellido: text("nombre_apellido").notNull(),
  cedula: text("cedula").notNull(),
  parroquia: text("parroquia"),
  banco: text("banco"),
  telefono: text("telefono"),
  correo: text("correo"),
  montoAsignado: numeric("monto_asignado", { precision: 14, scale: 2 }).notNull().default("0"),
  estadoPago: text("estado_pago").notNull().default("pendiente"), // pendiente | entregado
  posicion: integer("posicion").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const informes = pgTable("informes", {
  id: serial("id").primaryKey(),
  cicloId: integer("ciclo_id"),
  periodo: text("periodo").notNull(),
  destinatario: text("destinatario").notNull().default("lochitaclub@gmail.com"),
  asunto: text("asunto").notNull(),
  contenido: text("contenido").notNull(),
  estado: text("estado").notNull().default("registrado"), // registrado | enviado
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
