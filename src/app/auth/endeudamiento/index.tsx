import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert, Box, Button, Chip, Container, Dialog, DialogActions, DialogContent, DialogTitle, LinearProgress,
  Stack, Tab, Tabs, TextField, Typography,
} from "@mui/material";
import API from "@/services";
import type { ConfigEndeudamiento, ReglaEndeudamiento } from "@/services/dto/prestamos/endeudamiento";
import { categoriaPrestamo, importe } from "../solicitudes-prestamos/formatos";
import Historial from "./historial";
import TablaReglas, { EditorRegla } from "./reglas";
import Simulador from "./simulador";

const configKey = ["endeudamiento-config"];
type Editor = { regla: ReglaEndeudamiento | null; indice?: number; editar: boolean };

export default function ReglasEndeudamiento() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("vigente");
  const [edicion, setEdicion] = useState<{ revision: number; reglas: ReglaEndeudamiento[] } | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [publicacion, setPublicacion] = useState<{ revision: number; motivo: string } | null>(null);
  const consulta = useQuery({
    queryKey: configKey,
    queryFn: ({ signal }) => API.endeudamiento.config(signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const configuracion = consulta.data;
  const actualizar = (datos: ConfigEndeudamiento) => {
    queryClient.setQueryData(configKey, datos);
    setEdicion(null);
  };
  const guardar = useMutation({
    mutationFn: ({ revision, reglas }: NonNullable<typeof edicion>) => API.endeudamiento.guardar(revision, reglas),
    onSuccess: actualizar,
  });
  const publicar = useMutation({
    mutationFn: ({ revision, motivo }: NonNullable<typeof publicacion>) => API.endeudamiento.publicar(revision, motivo.trim()),
    onSuccess: (datos) => {
      actualizar(datos);
      setPublicacion(null);
      setTab("vigente");
      void queryClient.invalidateQueries({ queryKey: ["solicitud-prestamo-detalle"] });
    },
  });

  const ocupado = guardar.isPending || publicar.isPending;
  const borrador = edicion?.reglas ?? configuracion?.borrador ?? configuracion?.reglas ?? [];
  const desactualizado = edicion !== null && configuracion?.revision !== edicion.revision;
  const presentes = new Set(borrador.map((regla) => regla.origen_id));
  const quitadas = configuracion?.reglas.filter((regla) => !presentes.has(regla.origen_id)) ?? [];
  const cambiarReglas = (reglas: ReglaEndeudamiento[]) => {
    if (!configuracion) return;
    guardar.reset();
    setEdicion({ revision: edicion?.revision ?? configuracion.revision, reglas });
  };
  const verRegla = (regla: ReglaEndeudamiento) => setEditor({ regla, editar: false });
  const aplicarRegla = (regla: ReglaEndeudamiento) => {
    if (!editor?.editar) return;
    cambiarReglas(editor.indice === undefined
      ? [...borrador, regla]
      : borrador.map((fila, indice) => indice === editor.indice ? regla : fila));
    setEditor(null);
  };
  const confirmarPublicacion = (event: FormEvent) => {
    event.preventDefault();
    if (publicacion?.motivo.trim()) publicar.mutate(publicacion);
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Stack spacing={2}>
        <Stack direction="row" flexWrap="wrap" gap={1} justifyContent="space-between" alignItems="center">
          <Typography variant="h5" component="h1">Reglas de endeudamiento</Typography>
          <Button onClick={() => consulta.refetch()} disabled={consulta.isFetching || ocupado}>Actualizar</Button>
        </Stack>
        {consulta.isFetching && <LinearProgress aria-label="Cargando reglas de endeudamiento" />}
        {consulta.isError && <Alert severity="error">{consulta.error.message}</Alert>}
        {configuracion && (
          <>
            <Tabs value={tab} onChange={(_, valor) => setTab(valor)} variant="scrollable" scrollButtons="auto" aria-label="Administración de reglas">
              <Tab value="vigente" label="Vigente" />
              <Tab value="borrador" label={edicion ? "Borrador · Sin guardar" : "Borrador"} />
              <Tab value="simulador" label="Simulador" />
              <Tab value="historial" label="Historial" />
            </Tabs>
            {tab === "vigente" && (
              <>
                <Typography variant="h6" component="h2">Versión vigente {configuracion.vigente.id}</Typography>
                {publicar.isSuccess && <Alert severity="success">La versión {publicar.data.vigente.id} se publicó y ya se usa en las cotizaciones nuevas.</Alert>}
                <TablaReglas reglas={configuracion.reglas} onEdit={(indice) => verRegla(configuracion.reglas[indice])} />
              </>
            )}
            {tab === "borrador" && (
              <>
                <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
                  <Typography variant="h6" component="h2">Borrador de la versión {configuracion.vigente.id}</Typography>
                  <Chip size="small" label={edicion ? "Cambios sin guardar" : configuracion.borrador ? "Guardado" : "Sin borrador guardado"} />
                </Stack>
                {desactualizado && <Alert severity="warning">Hay una revisión más reciente. Podés revisar tus cambios antes de volver al borrador guardado.</Alert>}
                {guardar.isError && <Alert severity="error" sx={{ whiteSpace: "pre-line" }}>{guardar.error.message}</Alert>}
                {!edicion && configuracion.problemas.length > 0 && (
                  <Alert severity="warning">
                    Corregí estos conflictos antes de publicar.
                    <Box component="ul" sx={{ m: 0, maxHeight: 160, overflowY: "auto", pl: 3 }}>
                      {configuracion.problemas.map((problema) => <li key={problema}>{problema}</li>)}
                    </Box>
                  </Alert>
                )}
                <Stack direction="row" gap={1} flexWrap="wrap">
                  {configuracion.puede_editar && (
                    <>
                      <Button variant="outlined" disabled={ocupado || desactualizado}
                        onClick={() => setEditor({ regla: null, editar: true })}>Agregar regla</Button>
                      <Button variant="contained" disabled={!edicion || ocupado || desactualizado || consulta.isFetching}
                        onClick={() => { if (edicion) guardar.mutate(edicion); }}>Guardar borrador</Button>
                      {edicion && <Button disabled={ocupado} onClick={() => { setEdicion(null); guardar.reset(); }}>Volver al borrador guardado</Button>}
                    </>
                  )}
                  {configuracion.puede_publicar && (
                    <Button variant="contained" color="success"
                      disabled={ocupado || consulta.isFetching || edicion !== null || configuracion.borrador === null || configuracion.problemas.length > 0}
                      onClick={() => { publicar.reset(); setPublicacion({ revision: configuracion.revision, motivo: "" }); }}>
                      Revisar y publicar
                    </Button>
                  )}
                </Stack>
                <TablaReglas reglas={borrador} originales={configuracion.reglas}
                  onEdit={(indice) => setEditor({
                    indice, regla: borrador[indice], editar: configuracion.puede_editar && !ocupado && !desactualizado,
                  })}
                  onRemove={configuracion.puede_editar && !ocupado && !desactualizado
                    ? (indice) => cambiarReglas(borrador.filter((_, posicion) => posicion !== indice)) : undefined} />
                {quitadas.length > 0 && (
                  <Box>
                    <Typography variant="subtitle2">Reglas que se quitarán al publicar</Typography>
                    <Box component="ul" sx={{ mt: 0.5, pl: 3 }}>
                      {quitadas.map((regla) => <li key={regla.origen_id}>
                        {categoriaPrestamo(regla.categoria)} · Desde {regla.antiguedad_minima} meses · {importe(regla.salario_minimo, "PYG")} a {importe(regla.salario_maximo, "PYG")}
                      </li>)}
                    </Box>
                  </Box>
                )}
              </>
            )}
            {tab === "simulador" && (
              <>
                {edicion && <Alert severity="info">El simulador usa el último borrador guardado. Guardá tus cambios para incluirlos.</Alert>}
                <Simulador key={configuracion.revision} revision={configuracion.revision} version={configuracion.vigente.id}
                  plazos={configuracion.plazos} hayBorrador={configuracion.borrador !== null} />
              </>
            )}
            {tab === "historial" && <Historial vigente={configuracion.vigente.id} verRegla={verRegla} />}
          </>
        )}
      </Stack>
      {editor && <EditorRegla inicial={editor.regla} puedeEditar={editor.editar} onClose={() => setEditor(null)} onSave={aplicarRegla} />}
      {publicacion && configuracion && (
        <Dialog open fullWidth maxWidth="sm" onClose={() => { if (!publicar.isPending) setPublicacion(null); }} aria-labelledby="titulo-publicar">
          <Box component="form" onSubmit={confirmarPublicacion}>
            <DialogTitle id="titulo-publicar">Publicar reglas de endeudamiento</DialogTitle>
            <DialogContent dividers>
              <Stack spacing={2}>
                <Typography>Las {configuracion.borrador?.length} reglas del borrador se aplicarán a las nuevas cotizaciones.</Typography>
                <TextField autoFocus required multiline minRows={2} label="Motivo de la publicación" value={publicacion.motivo}
                  disabled={publicar.isPending} slotProps={{ htmlInput: { maxLength: 1000 } }}
                  onChange={(event) => setPublicacion({ ...publicacion, motivo: event.target.value })} />
                {publicar.isError && <Alert severity="error" sx={{ whiteSpace: "pre-line" }}>{publicar.error.message}</Alert>}
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button disabled={publicar.isPending} onClick={() => setPublicacion(null)}>Cancelar</Button>
              <Button type="submit" variant="contained" color="success" disabled={publicar.isPending || !publicacion.motivo.trim()}>
                {publicar.isPending ? "Publicando…" : "Publicar versión"}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>
      )}
    </Container>
  );
}
