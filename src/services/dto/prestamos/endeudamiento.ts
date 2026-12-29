export type Categoria = "NUEVO" | "RENOVACION";

export interface ReglaEndeudamiento {
  origen_id?: number | null;
  categoria: Categoria;
  antiguedad_minima: number | string;
  salario_minimo: number | string;
  salario_maximo: number | string;
  limite_prestable: number | string;
  credito_maximo: number | string;
  capacidad_pago_porcentaje: number | string;
  endeudamiento_total_porcentaje: number | string;
  informativos?: Record<string, number | string | null> | null;
}

export interface VersionEndeudamiento {
  id: number;
  autor: string | null;
  motivo: string;
  publicado_at: string;
}

export interface ConfigEndeudamiento {
  vigente: VersionEndeudamiento;
  reglas: ReglaEndeudamiento[];
  borrador: ReglaEndeudamiento[] | null;
  revision: number;
  problemas: string[];
  puede_editar: boolean;
  puede_publicar: boolean;
  plazos: number[];
}

export interface EntradaSimulacion {
  categoria: Categoria;
  antiguedad_meses: string;
  salario: string;
  monto: string;
  cuotas: string;
  cuotas_vigentes: string;
}

export interface CotizacionEndeudamiento {
  capital_maximo: number;
  capacidad_disponible_mensual: number;
  tasa_nominal_anual: number;
  cuota_estimada: number;
  total_estimado: number;
  cumple_limites: boolean;
}

export type ResultadoSimulacion = { error: string } | {
  regla: ReglaEndeudamiento;
  cotizacion: CotizacionEndeudamiento;
};

export interface ComparacionEndeudamiento {
  vigente: ResultadoSimulacion;
  borrador: ResultadoSimulacion | null;
}
