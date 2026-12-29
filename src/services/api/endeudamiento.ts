import { isAxiosError, type AxiosResponse } from "axios";
import { BASE } from "../base";
import type {
  ComparacionEndeudamiento, ConfigEndeudamiento, EntradaSimulacion, ReglaEndeudamiento, VersionEndeudamiento,
} from "../dto/prestamos/endeudamiento";

const ruta = "/prestamos/endeudamiento";

async function resultado<T>(peticion: Promise<AxiosResponse<{ results: T }>>): Promise<T> {
  try {
    return (await peticion).data.results;
  } catch (error) {
    if (isAxiosError<{ message?: string; errors?: Record<string, string[]> }>(error)) {
      const datos = error.response?.data;
      const validaciones = Object.values(datos?.errors ?? {}).flat();
      throw new Error(validaciones.join("\n") || datos?.message || "No se pudo completar la operación.");
    }
    throw error;
  }
}

export const endeudamientoApiService = {
  config: (signal?: AbortSignal) => resultado<ConfigEndeudamiento>(BASE.get(ruta, { signal })),
  guardar: (revision: number, reglas: ReglaEndeudamiento[]) => {
    const filas = reglas.map((regla) => {
      const editable = { ...regla };
      delete editable.informativos;
      return editable;
    });
    return resultado<ConfigEndeudamiento>(BASE.put(`${ruta}/borrador`, { revision, reglas: filas }));
  },
  publicar: (revision: number, motivo: string) => resultado<ConfigEndeudamiento>(
    BASE.post(`${ruta}/publicar`, { revision, motivo }),
  ),
  simular: (revision: number, entrada: EntradaSimulacion) => resultado<ComparacionEndeudamiento>(
    BASE.post(`${ruta}/simular`, { revision, ...entrada }),
  ),
  historial: (page: number, signal?: AbortSignal) => resultado<{
    data: VersionEndeudamiento[]; last_page: number;
  }>(BASE.get(`${ruta}/versiones`, { params: { page }, signal })),
  version: (id: number, signal?: AbortSignal) => resultado<{
    version: VersionEndeudamiento; reglas: ReglaEndeudamiento[];
  }>(BASE.get(`${ruta}/versiones/${id}`, { signal })),
};
