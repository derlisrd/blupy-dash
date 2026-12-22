import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  Alert, Button, Chip, Container, LinearProgress, Paper, Stack, Table, TableBody,
  TableCell, TableContainer, TableHead, TablePagination, TableRow, Typography,
} from "@mui/material";
import API from "@/services";
import DetallePrestamo from "./detalle";
import ImagenPrestamo from "./imagen";
import { categoriaPrestamo, estados, fechaPrestamo, importe, nombreCliente, tasaPrestamo } from "./formatos";

export default function SolicitudesPrestamos() {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const [solicitudId, setSolicitudId] = useState<number | null>(null);
  const [imagenId, setImagenId] = useState<number | null>(null);

  const { data, isPending, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["solicitudes-prestamos", page, perPage],
    queryFn: ({ signal }) => API.solicitudes.listarPrestamos(page, perPage, signal),
    placeholderData: keepPreviousData,
    retry: false,
  });

  useEffect(() => {
    if (data?.page === page && page > data.last_page) {
      setPage(data.last_page);
    }
  }, [data, page]);

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Stack spacing={2}>
        <Typography component="h1" variant="h5">Solicitudes de préstamos</Typography>
        {isError && (
          <Alert
            severity="error"
            action={<Button color="inherit" onClick={() => refetch()} disabled={isFetching}>Reintentar</Button>}
          >
            {error.message}
          </Alert>
        )}
        <Paper variant="outlined" aria-busy={isFetching}>
          {isFetching && <LinearProgress aria-label="Cargando solicitudes de préstamos" />}
          <TableContainer>
            <Table size="small" aria-label="Solicitudes de préstamos" sx={{ minWidth: 1290 }}>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Cédula</TableCell>
                  <TableCell>Cliente</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell align="right">Monto solicitado</TableCell>
                  <TableCell align="right">Cuotas</TableCell>
                  <TableCell align="right">Tasa anual</TableCell>
                  <TableCell align="right">Cuota estimada</TableCell>
                  <TableCell align="right">Total estimado</TableCell>
                  <TableCell>Fecha</TableCell>
                  <TableCell>Imagen</TableCell>
                  <TableCell>Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data?.results.map((solicitud) => {
                  const { cliente, moneda } = solicitud;
                  return (
                    <TableRow key={solicitud.id} hover>
                      <TableCell component="th" scope="row">{solicitud.id}</TableCell>
                      <TableCell>{cliente?.cedula ?? "—"}</TableCell>
                      <TableCell>{nombreCliente(cliente)}</TableCell>
                      <TableCell>{categoriaPrestamo(solicitud.categoria)}</TableCell>
                      <TableCell>
                        <Chip size="small" label={estados[solicitud.estado] ?? solicitud.estado}
                          color={solicitud.estado === "PENDIENTE" ? "warning" : "default"} variant="outlined" />
                      </TableCell>
                      <TableCell align="right">{importe(solicitud.monto_solicitado, moneda)}</TableCell>
                      <TableCell align="right">{solicitud.plazo_solicitado}</TableCell>
                      <TableCell align="right">{tasaPrestamo(solicitud.tasa_nominal_anual)}</TableCell>
                      <TableCell align="right">{importe(solicitud.cuota_estimada, moneda)}</TableCell>
                      <TableCell align="right">{importe(solicitud.total_estimado, moneda)}</TableCell>
                      <TableCell>{fechaPrestamo(solicitud.fecha_solicitud ?? solicitud.created_at)}</TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        {solicitud.tiene_imagen ? (
                          <Button size="small" aria-label={`Ver imagen de solicitud ${solicitud.id}`}
                            onClick={() => setImagenId(solicitud.id)}>
                            Ver imagen
                          </Button>
                        ) : "Sin imagen"}
                      </TableCell>
                      <TableCell>
                        <Button size="small" aria-label={`Ver detalle de solicitud ${solicitud.id}`}
                          onClick={() => setSolicitudId(solicitud.id)}>
                          Ver detalle
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {!isPending && !isError && !isFetching && data?.total === 0 && (
                  <TableRow>
                    <TableCell colSpan={13} align="center" sx={{ py: 4 }}>
                      No hay solicitudes de préstamos.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          {data && data.total > 0 && (
            <TablePagination
              component="div"
              count={data.total}
              page={Math.min(data.page, data.last_page) - 1}
              rowsPerPage={data.per_page}
              rowsPerPageOptions={[10, 25, 50, 100]}
              labelRowsPerPage="Filas por página"
              labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
              getItemAriaLabel={(tipo) => tipo === "previous" ? "Página anterior" : "Página siguiente"}
              disabled={isFetching}
              onPageChange={(_, pagina) => setPage(pagina + 1)}
              onRowsPerPageChange={(event) => {
                setPerPage(Number(event.target.value));
                setPage(1);
              }}
            />
          )}
        </Paper>
      </Stack>
      {solicitudId !== null && (
        <DetallePrestamo key={solicitudId} id={solicitudId} onClose={() => setSolicitudId(null)} />
      )}
      {imagenId !== null && (
        <ImagenPrestamo key={imagenId} id={imagenId} onClose={() => setImagenId(null)} />
      )}
    </Container>
  );
}
