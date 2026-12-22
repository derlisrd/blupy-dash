import { useEffect, useState } from "react";
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, LinearProgress } from "@mui/material";
import API from "@/services";

type VistaImagen = { url: string } | { error: string } | null;

export default function ImagenPrestamo({ id, onClose }: { id: number; onClose: () => void }) {
  const [vista, setVista] = useState<VistaImagen>(null);

  useEffect(() => {
    const controller = new AbortController();
    let url: string | undefined;

    API.solicitudes.imagenPrestamo(id, controller.signal)
      .then((imagen) => {
        if (controller.signal.aborted) return;

        url = URL.createObjectURL(imagen);
        setVista({ url });
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) setVista({ error: error.message });
      });

    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [id]);

  return (
    <Dialog open fullWidth maxWidth="md" onClose={onClose} aria-labelledby="imagen-prestamo-titulo">
      <DialogTitle id="imagen-prestamo-titulo">Imagen de la solicitud #{id}</DialogTitle>
      <DialogContent dividers aria-busy={vista === null}>
        {vista === null && <LinearProgress aria-label="Cargando imagen de la solicitud" />}
        {vista && "error" in vista && <Alert severity="error">{vista.error}</Alert>}
        {vista && "url" in vista && (
          <Box component="img" src={vista.url} alt={`Imagen de la solicitud de préstamo ${id}`}
            onError={() => setVista({ error: "No se pudo mostrar la imagen de la solicitud." })}
            sx={{ display: "block", maxWidth: "100%", maxHeight: "65vh", mx: "auto", objectFit: "contain" }} />
        )}
      </DialogContent>
      <DialogActions><Button onClick={onClose}>Cerrar</Button></DialogActions>
    </Dialog>
  );
}
