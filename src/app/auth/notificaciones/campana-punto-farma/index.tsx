import { BASE } from "@/services/base";
import {
  Alert, Button, Checkbox, Container, Dialog, DialogActions, DialogContent,
  DialogContentText, DialogTitle, FormControlLabel, Stack, TextField, Typography,
} from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useRef, useState, type FormEvent } from "react";

type Resultado = { encolados: number; duplicados: number };
type ErrorApi = { message?: string; errors?: Record<string, string[]> };

const formatoCsv = "email,nombre,url_baja";

export default function CampanaPuntoFarma() {
  const [fecha, setFecha] = useState("");
  const [condiciones, setCondiciones] = useState("");
  const [urlPromocion, setUrlPromocion] = useState("");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [habilitados, setHabilitados] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const inputArchivo = useRef<HTMLInputElement>(null);

  const envio = useMutation({
    mutationFn: async (formulario: FormData) => {
      const { data } = await BASE.post<Resultado>("/jobs/mail-campana-punto-farma", formulario);
      return data;
    },
    onSuccess: () => {
      setArchivo(null);
      setHabilitados(false);
      if (inputArchivo.current) inputArchivo.current.value = "";
    },
  });

  const prepararEnvio = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!archivo || !habilitados || envio.isPending) return;
    envio.reset();
    setConfirmar(true);
  };

  const encolar = () => {
    if (!archivo || !habilitados || envio.isPending) return;
    const formulario = new FormData();
    formulario.append("file", archivo);
    formulario.append("fecha", fecha);
    formulario.append("condiciones", condiciones.trim());
    formulario.append("url_promocion", urlPromocion.trim());
    formulario.append("destinatarios_habilitados", "1");

    setConfirmar(false);
    envio.mutate(formulario);
  };

  const respuestaError = isAxiosError<ErrorApi>(envio.error) ? envio.error.response : undefined;
  const mensajes = Object.values(respuestaError?.data?.errors ?? {}).flat();
  const errorEnvio = respuestaError?.status === 403
    ? "Tu usuario necesita el permiso para gestionar jobs."
    : mensajes[0] ?? respuestaError?.data?.message ?? "No se pudo encolar la campaña.";

  return (
    <Container maxWidth="sm" sx={{ py: 3 }}>
      <Stack component="form" spacing={2} onSubmit={prepararEnvio}>
        <Typography variant="h5" component="h1">Miércoles de 30% con Blupy en Punto Farma</Typography>

        {envio.isError && <Alert severity="error">{errorEnvio}</Alert>}
        {envio.data && (
          <Alert severity={envio.data.encolados > 0 ? "success" : "info"}>
            Correos aceptados para encolar: {envio.data.encolados}.
            {envio.data.duplicados > 0 && ` Duplicados omitidos: ${envio.data.duplicados}.`}
          </Alert>
        )}

        <TextField
          required type="date" label="Miércoles de la promoción" value={fecha}
          onChange={(event) => setFecha(event.target.value)} slotProps={{ inputLabel: { shrink: true } }}
          disabled={envio.isPending}
        />
        <TextField
          required multiline minRows={3} label="Condiciones de la promoción" value={condiciones}
          onChange={(event) => setCondiciones(event.target.value)}
          slotProps={{ htmlInput: { maxLength: 1000 } }} disabled={envio.isPending}
        />
        <TextField
          type="url" label="Enlace de la promoción (opcional)" value={urlPromocion}
          onChange={(event) => setUrlPromocion(event.target.value)}
          slotProps={{ htmlInput: { maxLength: 2048 } }} disabled={envio.isPending}
        />
        <Stack spacing={1}>
          <Typography variant="subtitle2" component="label" htmlFor="destinatarios-campana">
            CSV de destinatarios
          </Typography>
          <input
            id="destinatarios-campana" type="file" accept=".csv,text/csv" required
            ref={inputArchivo} onChange={(event) => setArchivo(event.target.files?.[0] ?? null)}
            disabled={envio.isPending} aria-describedby="formato-campana"
          />
          <Typography variant="body2" color="text.secondary" id="formato-campana">
            Encabezado: <code>{formatoCsv}</code>. El nombre es opcional. Usá UTF-8 y un archivo de hasta 5 MB.
          </Typography>
        </Stack>
        <FormControlLabel
          control={
            <Checkbox checked={habilitados} onChange={(_, checked) => setHabilitados(checked)} disabled={envio.isPending} />
          }
          label="Confirmo que el CSV contiene solo usuarios habilitados para recibir promociones."
        />
        <Button
          type="submit" variant="contained"
          disabled={!archivo || !habilitados || !fecha || !condiciones.trim() || envio.isPending}
        >
          {envio.isPending ? "Encolando…" : "Revisar envío"}
        </Button>
      </Stack>

      <Dialog open={confirmar} onClose={() => setConfirmar(false)} aria-labelledby="confirmar-campana">
        <DialogTitle id="confirmar-campana">Encolar campaña</DialogTitle>
        <DialogContent>
          <DialogContentText>
            El envío a los destinatarios de {archivo?.name} comenzará en segundo plano al confirmar.
            La fecha {fecha} corresponde al miércoles anunciado en el correo.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmar(false)}>Volver</Button>
          <Button variant="contained" onClick={encolar}>Encolar envío</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
