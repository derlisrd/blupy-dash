import { BASE } from "../base";
import { isAxiosError } from "axios";
import { AprobarSolicitudResponse } from "../dto/solicitudes/aprobar";
import { SolicitudesResponse } from "../dto/solicitudes/solicitudes";
import { ActualizarSolicitudResponse } from "../dto/solicitudes/actualizar.solicitud";
import type {
  DecisionPrestamo, SolicitudPrestamoDetalleResponse, SolicitudesPrestamosResponse,
} from "../dto/solicitudes/prestamos";

export const solicitudesApiService = {
  listarPrestamos: async (page: number, perPage: number, signal?: AbortSignal) => {
    try {
      const { data } = await BASE.get<SolicitudesPrestamosResponse>("/solicitudes/prestamos", {
        params: { page, per_page: perPage },
        signal,
      });

      if (data?.success !== true || !Array.isArray(data.results)) {
        throw new Error(data?.message || "El servidor devolvió una respuesta inválida.");
      }

      return data;
    } catch (error) {
      if (isAxiosError<{ message?: string }>(error)) {
        throw new Error(error.response?.data?.message || "No se pudieron cargar las solicitudes de préstamo.");
      }
      throw error;
    }
  },
  detallePrestamo: async (id: number, signal?: AbortSignal) => {
    try {
      const { data } = await BASE.get<SolicitudPrestamoDetalleResponse>(`/solicitudes/prestamos/${id}`, { signal });
      if (data?.success !== true || data.results?.id !== id) {
        throw new Error(data?.message || "No se encontró el detalle de la solicitud.");
      }
      return data;
    } catch (error) {
      if (isAxiosError<{ message?: string }>(error)) {
        throw new Error(error.response?.data?.message || "No se pudo cargar el detalle de la solicitud.");
      }
      throw error;
    }
  },
  imagenPrestamo: async (id: number, signal: AbortSignal) => {
    try {
      const { data } = await BASE.get<Blob>(`/solicitudes/prestamos/${id}/imagen`, {
        responseType: "blob",
        signal,
      });
      return data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) {
        throw new Error("La solicitud no tiene una imagen disponible.");
      }
      throw new Error("No se pudo cargar la imagen de la solicitud.");
    }
  },
  decidirPrestamo: async (id: number, decision: DecisionPrestamo) => {
    try {
      const { data } = await BASE.patch<{
        success: boolean;
        message?: string;
        results: { id: number; estado: DecisionPrestamo["estado"] };
      }>(`/solicitudes/prestamos/${id}/decision`, decision);
      if (data?.success !== true || data.results?.id !== id || data.results?.estado !== decision.estado) {
        throw new Error(data?.message || "El servidor no confirmó el cambio de estado.");
      }
      return data;
    } catch (error) {
      if (isAxiosError<{ message?: string }>(error)) {
        throw new Error(error.response?.data?.message || "No se pudo guardar la decisión.");
      }
      throw error;
    }
  },
  list: async (token: string | null) => {
    try {
      const { data, status } = await BASE.get("/solicitudes", { headers: { Authorization: token } });
      return SolicitudesResponse.fromJSON({ success: true, message: "", results: data.results, status: status });
    } catch (error) {
      if (isAxiosError(error)) {
       throw new Error(error.response?.data.message || 'Error de servidor')
      }
      throw new Error('Error de servidor')
    }
  },
  buscar: async (q: string, token: string | null) => {
    try {
      const { data, status } = await BASE.get(`/solicitudes/buscar?q=${q}`, { headers: { Authorization: token } });
      return SolicitudesResponse.fromJSON({ success: true, message: "", results: data.results, status: status });
    } catch (error) {
      if (error instanceof Error) {
        return new SolicitudesResponse({ success: false, message: error.message, results: [], status: 500 });
      }
      return new SolicitudesResponse({ success: false, message: "Error desconocido", results: [], status: 500 });
    }
  },
  aprobarSolicitud: async (codigo: string, token: string | null) => {
    try {
      const { data, status } = await BASE.post(`/solicitudes/aprobar`, {codigo: codigo}, { headers: { Authorization: token } });
      return AprobarSolicitudResponse.fromJSON({ success: true, message: data.message, status: status, results: data.results });
    } catch (e) {
      if (isAxiosError(e)) {
        return new AprobarSolicitudResponse({ success: false, message: e.response?.data.message, status: e.response?.status || 500, results: null });
      }
      return new AprobarSolicitudResponse({ success: false, message: "Error desconocido", status: 500, results: null });
    }
  },
  actualizarSolicitud: async (q : string , token: string | null) => {
    try {
      const { data, status } = await BASE.put(`/solicitudes/actualizar-solicitud`, {codigo: q}, { headers: { Authorization: token } });
      return new ActualizarSolicitudResponse ({ success: true, message: data.message, results: data.results, status: status })
    } catch (e) {
      if (isAxiosError(e)) {
        return  new ActualizarSolicitudResponse({ success: false, message: e.response?.data.message, results: null, status: e.response?.status || 500 })
      }
      return  new ActualizarSolicitudResponse({ success: false, message: "Error desconocido", results: null, status: 500 })
    }
  }
};
