import type { SolicitudPrestamo } from "@/services/dto/solicitudes/prestamos";

const formatoNumero = new Intl.NumberFormat("es-PY", { maximumFractionDigits: 2 });
const formatoTasa = new Intl.NumberFormat("es-PY", { maximumFractionDigits: 4 });
const formatoFecha = new Intl.DateTimeFormat("es-PY", { timeZone: "America/Asuncion" });

export const estados: Record<string, string> = {
  PENDIENTE: "Pendiente",
  EN_EVALUACION: "En evaluación",
  APROBADA: "Aprobada",
  RECHAZADA: "Rechazada",
  CANCELADA: "Cancelada",
  DESEMBOLSADA: "Desembolsada",
};

export function importe(valor: string | number | null, moneda: string): string {
  if (valor === null) return "—";
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return "—";
  return `${moneda === "PYG" ? "Gs." : moneda} ${formatoNumero.format(numero)}`;
}

export function fechaPrestamo(fecha: string | null): string {
  if (!fecha) return "—";
  const timestamp = Date.parse(fecha);
  return Number.isNaN(timestamp) ? "—" : formatoFecha.format(timestamp);
}

export function nombreCliente(cliente: SolicitudPrestamo["cliente"]): string {
  return [
    cliente?.nombre_primero, cliente?.nombre_segundo,
    cliente?.apellido_primero, cliente?.apellido_segundo,
  ].filter(Boolean).join(" ") || "—";
}

export function categoriaPrestamo(categoria: SolicitudPrestamo["categoria"]): string {
  if (categoria === "NUEVO") return "Nuevo";
  if (categoria === "RENOVACION") return "Renovación";
  return "—";
}

export function tasaPrestamo(tasa: string | null): string {
  return tasa === null ? "—" : `${formatoTasa.format(Number(tasa))} %`;
}
