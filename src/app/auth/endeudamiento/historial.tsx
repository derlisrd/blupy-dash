import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Alert, Button, Chip, LinearProgress, Pagination, Paper, Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Typography,
} from "@mui/material";
import API from "@/services";
import type { ReglaEndeudamiento } from "@/services/dto/prestamos/endeudamiento";
import TablaReglas from "./reglas";

const fechaPublicacion = new Intl.DateTimeFormat("es-PY", {
  dateStyle: "short", timeStyle: "short", timeZone: "America/Asuncion",
});

export default function Historial({ vigente, verRegla }: { vigente: number; verRegla: (regla: ReglaEndeudamiento) => void }) {
  const [page, setPage] = useState(1);
  const [id, setId] = useState<number | null>(null);
  const historial = useQuery({
    queryKey: ["endeudamiento-historial", vigente, page],
    queryFn: ({ signal }) => API.endeudamiento.historial(page, signal),
    retry: false,
  });
  const version = useQuery({
    queryKey: ["endeudamiento-version", id],
    queryFn: ({ signal }) => API.endeudamiento.version(id!, signal),
    enabled: id !== null,
    retry: false,
  });

  return (
    <Stack spacing={2}>
      <Typography variant="h6" component="h2">Historial de publicaciones</Typography>
      {historial.isFetching && <LinearProgress aria-label="Cargando historial" />}
      {historial.isError && <Alert severity="error">{historial.error.message}</Alert>}
      {historial.data && (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small" aria-label="Historial de publicaciones" sx={{ minWidth: 600 }}>
            <TableHead>
              <TableRow>
                <TableCell>Versión</TableCell><TableCell>Fecha</TableCell><TableCell>Publicado por</TableCell>
                <TableCell>Motivo</TableCell><TableCell>Reglas</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {historial.data.data.map((fila) => (
                <TableRow key={fila.id} selected={id === fila.id}>
                  <TableCell>{fila.id} {fila.id === vigente && <Chip size="small" label="Vigente" />}</TableCell>
                  <TableCell>{fechaPublicacion.format(new Date(fila.publicado_at))}</TableCell>
                  <TableCell>{fila.autor ?? "Sistema"}</TableCell>
                  <TableCell sx={{ overflowWrap: "anywhere" }}>{fila.motivo}</TableCell>
                  <TableCell><Button size="small" onClick={() => setId(fila.id)}>Ver versión</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      {historial.data && historial.data.last_page > 1 && (
        <Pagination count={historial.data.last_page} page={page} onChange={(_, pagina) => setPage(pagina)} />
      )}
      {version.isFetching && <LinearProgress aria-label="Cargando versión" />}
      {version.isError && <Alert severity="error">{version.error.message}</Alert>}
      {version.data && (
        <>
          <Typography variant="h6" component="h3">Reglas de la versión {version.data.version.id}</Typography>
          <TablaReglas key={version.data.version.id} reglas={version.data.reglas}
            onEdit={(indice) => verRegla(version.data.reglas[indice])} />
        </>
      )}
    </Stack>
  );
}
