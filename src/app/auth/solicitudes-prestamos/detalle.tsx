import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, LinearProgress, Stack, TextField, Typography,
} from "@mui/material";
import API from "@/services";
import type { DecisionPrestamo } from "@/services/dto/solicitudes/prestamos";
import { categoriaPrestamo, estados, fechaPrestamo, importe, nombreCliente, tasaPrestamo } from "./formatos";

interface Props {
  id: number;
  onClose: () => void;
}

type Campo = [label: string, value: string | number | null];

function Campos({ campos }: { campos: Campo[] }) {
  return (
    <Box component="dl" sx={{
      display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" }, gap: 2, m: 0,
    }}>
      {campos.map(([label, value]) => (
        <Box key={label}>
          <Typography component="dt" variant="body2" color="text.secondary">{label}</Typography>
          <Typography component="dd" sx={{ m: 0, overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>
            {value ?? "—"}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

export default function DetallePrestamo({ id, onClose }: Props) {
  const queryClient = useQueryClient();
  const [decision, setDecision] = useState<DecisionPrestamo["estado"] | null>(null);
  const [motivo, setMotivo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const detalleKey = ["solicitud-prestamo-detalle", id];

  const detalle = useQuery({
    queryKey: detalleKey,
    queryFn: ({ signal }) => API.solicitudes.detallePrestamo(id, signal),
    retry: false,
  });

  const guardar = useMutation({
    mutationFn: (datos: DecisionPrestamo) => API.solicitudes.decidirPrestamo(id, datos),
    onSuccess: (respuesta) => {
      setDecision(null);
      setMensaje(respuesta.message ?? "Decisión registrada.");
    },
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: detalleKey }),
        queryClient.invalidateQueries({ queryKey: ["solicitudes-prestamos"] }),
      ]);
    },
  });

  const solicitud = detalle.data?.results;
  const comparacion = detalle.data?.comparacion_reglas;
  const puedeDecidir = detalle.data?.puede_decidir && solicitud?.estado === "PENDIENTE" && !detalle.isError;
  const aprobar = decision === "APROBADA";

  const confirmar = () => {
    if (!decision || !puedeDecidir || guardar.isPending || detalle.isFetching) return;
    guardar.mutate(decision === "APROBADA"
      ? { estado: decision }
      : { estado: decision, motivo_rechazo: motivo.trim() || undefined });
  };

  return (
    <Dialog open fullWidth maxWidth="sm" onClose={() => { if (!guardar.isPending) onClose(); }}
      aria-labelledby="detalle-prestamo-titulo">
      <DialogTitle id="detalle-prestamo-titulo">Solicitud de préstamo #{id}</DialogTitle>
      {(detalle.isFetching || guardar.isPending) && <LinearProgress aria-label="Procesando solicitud" />}
      <DialogContent dividers>
        <Stack spacing={2} aria-busy={detalle.isFetching || guardar.isPending}>
          {mensaje && <Alert severity="success">{mensaje}</Alert>}
          {guardar.isError && <Alert severity="error">{guardar.error.message}</Alert>}
          {detalle.isError && (
            <Alert severity="error" action={<Button color="inherit" onClick={() => detalle.refetch()}>Reintentar</Button>}>
              {detalle.error.message}
            </Alert>
          )}
          {solicitud && (
            <>
              <Campos campos={[
                ["Cliente", nombreCliente(solicitud.cliente)],
                ["Cédula", solicitud.cliente?.cedula ?? null],
                ["Tipo", categoriaPrestamo(solicitud.categoria)],
                ["Estado", estados[solicitud.estado] ?? solicitud.estado],
                ["Fecha de solicitud", fechaPrestamo(solicitud.fecha_solicitud ?? solicitud.created_at)],
              ]} />
              <Divider />
              <Typography component="h2" variant="subtitle1">Condiciones solicitadas</Typography>
              <Campos campos={[
                ["Monto solicitado", importe(solicitud.monto_solicitado, solicitud.moneda)],
                ["Cantidad de cuotas", solicitud.plazo_solicitado],
                ["Tasa nominal anual", tasaPrestamo(solicitud.tasa_nominal_anual)],
                ["Cuota mensual estimada", importe(solicitud.cuota_estimada, solicitud.moneda)],
                ["Total estimado", importe(solicitud.total_estimado, solicitud.moneda)],
                ["Salario mensual", importe(solicitud.salario, solicitud.moneda)],
                ["Cuotas vigentes por mes", importe(solicitud.cuotas_vigentes, solicitud.moneda)],
                ["Antigüedad laboral (meses)", solicitud.antiguedad_meses],
                ["Capital máximo", importe(solicitud.capital_maximo, solicitud.moneda)],
                ["Capacidad mensual disponible", importe(solicitud.capacidad_disponible_mensual, solicitud.moneda)],
              ]} />
              {comparacion && (
                <Alert severity={"error" in comparacion || !comparacion.cotizacion.cumple_limites ? "warning" : "info"}>
                  <Typography variant="subtitle2">Reglas vigentes · Versión {comparacion.vigente_id}</Typography>
                  <Typography variant="body2">La solicitud se cotizó con la versión {comparacion.original_id}.</Typography>
                  {"error" in comparacion ? comparacion.error : (
                    <Campos campos={[
                      ["Capital máximo", importe(comparacion.cotizacion.capital_maximo, solicitud.moneda)],
                      ["Capacidad mensual", importe(comparacion.cotizacion.capacidad_disponible_mensual, solicitud.moneda)],
                      ["Cuota estimada", importe(comparacion.cotizacion.cuota_estimada, solicitud.moneda)],
                      ["Evaluación", comparacion.cotizacion.cumple_limites ? "Cumple los límites vigentes" : "Excede los límites vigentes"],
                    ]} />
                  )}
                </Alert>
              )}
              <Divider />
              <Typography component="h2" variant="subtitle1">Domicilio y trabajo</Typography>
              <Campos campos={[
                ["Dirección", solicitud.direccion], ["Barrio", solicitud.barrio],
                ["Ciudad", solicitud.ciudad], ["Sector", solicitud.sector], ["Cargo", solicitud.cargo],
              ]} />
              {solicitud.fecha_evaluacion && (
                <>
                  <Divider />
                  <Typography component="h2" variant="subtitle1">Evaluación</Typography>
                  <Campos campos={[
                    ["Fecha de evaluación", fechaPrestamo(solicitud.fecha_evaluacion)],
                    ...(solicitud.monto_aprobado !== null
                      ? [["Monto aprobado", importe(solicitud.monto_aprobado, solicitud.moneda)],
                         ["Cuotas aprobadas", solicitud.plazo_aprobado]] satisfies Campo[]
                      : []),
                    ...(solicitud.motivo_rechazo ? [["Motivo de rechazo", solicitud.motivo_rechazo]] satisfies Campo[] : []),
                  ]} />
                </>
              )}
            </>
          )}
          {puedeDecidir && decision && (
            <>
              <Divider />
              <Typography component="h2" variant="subtitle1">
                {aprobar ? "Confirmar aprobación" : "Confirmar rechazo"}
              </Typography>
              {aprobar ? (
                <Typography variant="body2">Se aprobarán el monto y el plazo solicitados.</Typography>
              ) : (
                <TextField
                  label="Motivo de rechazo (opcional)"
                  value={motivo}
                  onChange={(event) => setMotivo(event.target.value)}
                  disabled={guardar.isPending}
                  multiline minRows={2}
                  inputProps={{ maxLength: 1000 }}
                />
              )}
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ flexWrap: "wrap", rowGap: 1 }}>
        <Button onClick={onClose} disabled={guardar.isPending}>Cerrar</Button>
        {puedeDecidir && (decision ? (
          <>
            <Button onClick={() => { setDecision(null); guardar.reset(); }} disabled={guardar.isPending}>Cancelar</Button>
            <Button variant="contained" color={aprobar ? "success" : "error"}
              onClick={confirmar} disabled={guardar.isPending || detalle.isFetching}>
              {aprobar ? "Confirmar aprobación" : "Confirmar rechazo"}
            </Button>
          </>
        ) : (
          <>
            <Button color="error" onClick={() => setDecision("RECHAZADA")} disabled={guardar.isPending}>Rechazar</Button>
            <Button variant="contained" onClick={() => setDecision("APROBADA")} disabled={guardar.isPending}>Aprobar</Button>
          </>
        ))}
      </DialogActions>
    </Dialog>
  );
}
