import type { CotizacionEndeudamiento } from "../prestamos/endeudamiento";

export interface SolicitudPrestamo {
  id: number;
  cliente_id: number;
  categoria: "NUEVO" | "RENOVACION" | null;
  estado: string;
  moneda: string;
  monto_solicitado: string;
  plazo_solicitado: number;
  tasa_nominal_anual: string | null;
  cuota_estimada: number | null;
  total_estimado: number | null;
  fecha_solicitud: string | null;
  created_at: string | null;
  tiene_imagen: boolean;
  cliente: {
    id: number;
    cedula: string | null;
    nombre_primero: string | null;
    nombre_segundo: string | null;
    apellido_primero: string | null;
    apellido_segundo: string | null;
  } | null;
}

export interface SolicitudesPrestamosResponse {
  success: boolean;
  message?: string;
  results: SolicitudPrestamo[];
  total: number;
  page: number;
  per_page: number;
  last_page: number;
}

export interface DetalleSolicitudPrestamo extends SolicitudPrestamo {
  salario: number | null;
  antiguedad_meses: number | null;
  cuotas_vigentes: number | null;
  direccion: string | null;
  barrio: string | null;
  ciudad: string | null;
  sector: string | null;
  cargo: string | null;
  capital_maximo: number | null;
  capacidad_disponible_mensual: number | null;
  monto_aprobado: string | null;
  plazo_aprobado: number | null;
  motivo_rechazo: string | null;
  fecha_evaluacion: string | null;
  fecha_aprobacion: string | null;
}

export interface SolicitudPrestamoDetalleResponse {
  success: boolean;
  message?: string;
  results: DetalleSolicitudPrestamo;
  puede_decidir: boolean;
  comparacion_reglas?: ({ original_id: number; vigente_id: number }
    & ({ error: string } | { cotizacion: CotizacionEndeudamiento })) | null;
}

export type DecisionPrestamo = { estado: "APROBADA" } | {
  estado: "RECHAZADA";
  motivo_rechazo?: string;
};
