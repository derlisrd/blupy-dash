import { useState, type FormEvent } from "react";
import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import type { Categoria, ReglaEndeudamiento } from "@/services/dto/prestamos/endeudamiento";
import { categoriaPrestamo } from "../solicitudes-prestamos/formatos";
import CampoEntero from "./campo-entero";

const campos = [
  { clave: "antiguedad_minima", titulo: "Antigüedad mínima (meses)", minimo: 0, maximo: 65535 },
  { clave: "salario_minimo", titulo: "Salario mínimo (Gs.)", minimo: 1, maximo: 999999999999, separarMiles: true },
  { clave: "salario_maximo", titulo: "Salario máximo (Gs.)", minimo: 1, maximo: 999999999999, separarMiles: true },
  { clave: "limite_prestable", titulo: "Multiplicador del salario", minimo: 0.01, maximo: 999.99, paso: 0.01 },
  { clave: "credito_maximo", titulo: "Crédito máximo (Gs.)", minimo: 1, maximo: 999999999999, separarMiles: true },
  { clave: "capacidad_pago_porcentaje", titulo: "Capacidad de pago (%)", minimo: 0, maximo: 100, paso: 0.01 },
  { clave: "endeudamiento_total_porcentaje", titulo: "Endeudamiento total (%)", minimo: 0, maximo: 100, paso: 0.01 },
] as const;

const informativos = [
  ["credito_minimo", "Crédito mínimo"],
  ["capacidad_ingreso_minimo", "Capacidad de ingreso mínima"],
  ["capacidad_ingreso_maximo", "Capacidad de ingreso máxima"],
  ["endeudamiento_empresa_minimo", "Endeudamiento mínimo de empresa"],
  ["endeudamiento_empresa_maximo", "Endeudamiento máximo de empresa"],
] as const;

const numero = new Intl.NumberFormat("es-PY", { maximumFractionDigits: 2 });

const reglaNueva: ReglaEndeudamiento = {
  categoria: "NUEVO", antiguedad_minima: "", salario_minimo: "", salario_maximo: "", limite_prestable: "",
  credito_maximo: "", capacidad_pago_porcentaje: "", endeudamiento_total_porcentaje: "",
};

export function EditorRegla({ inicial, puedeEditar, onClose, onSave }: {
  inicial: ReglaEndeudamiento | null;
  puedeEditar: boolean;
  onClose: () => void;
  onSave: (regla: ReglaEndeudamiento) => void;
}) {
  const [regla, setRegla] = useState(inicial ?? reglaNueva);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave(regla);
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="titulo-regla">
      <Box component="form" onSubmit={submit}>
        <DialogTitle id="titulo-regla">{puedeEditar ? "Editar regla del borrador" : "Detalle de la regla"}</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <TextField select label="Categoría" value={regla.categoria} disabled={!puedeEditar}
              onChange={(event) => setRegla({ ...regla, categoria: event.target.value as Categoria })}>
              <MenuItem value="NUEVO">Nuevo</MenuItem>
              <MenuItem value="RENOVACION">Renovación</MenuItem>
            </TextField>
            {campos.map((campo) => "separarMiles" in campo ? (
              <CampoEntero key={campo.clave} label={campo.titulo} value={regla[campo.clave]} min={campo.minimo}
                max={campo.maximo} readOnly={!puedeEditar}
                onChange={(valor) => setRegla((actual) => ({ ...actual, [campo.clave]: valor }))} />
            ) : (
              <TextField key={campo.clave} type="number" required label={campo.titulo} value={regla[campo.clave]}
                slotProps={{ htmlInput: { min: campo.minimo, max: campo.maximo, step: "paso" in campo ? campo.paso : 1, readOnly: !puedeEditar } }}
                onChange={(event) => setRegla({ ...regla, [campo.clave]: event.target.value })} />
            ))}
          </Box>
          {regla.informativos && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2">Parámetros informativos fuera del cálculo actual</Typography>
              {informativos.map(([clave, titulo]) => (
                <Typography key={clave} variant="body2" color="text.secondary">
                  {titulo} · {regla.informativos?.[clave] == null ? "—" : numero.format(Number(regla.informativos[clave]))}
                </Typography>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>{puedeEditar ? "Cancelar" : "Cerrar"}</Button>
          {puedeEditar && <Button type="submit" variant="contained">Aplicar al borrador</Button>}
        </DialogActions>
      </Box>
    </Dialog>
  );
}

export default function TablaReglas({ reglas, originales, onEdit, onRemove }: {
  reglas: ReglaEndeudamiento[];
  originales?: ReglaEndeudamiento[];
  onEdit: (indice: number) => void;
  onRemove?: (indice: number) => void;
}) {
  const [categoria, setCategoria] = useState("");
  const [salario, setSalario] = useState("");
  const [antiguedad, setAntiguedad] = useState("");
  const origenes = new Map(originales?.map((regla) => [regla.origen_id, regla]));
  const filas = reglas.map((regla, indice) => ({ regla, indice })).filter(({ regla }) => (
    (!categoria || regla.categoria === categoria)
    && (!salario || (Number(regla.salario_minimo) <= Number(salario) && Number(regla.salario_maximo) >= Number(salario)))
    && (!antiguedad || Number(regla.antiguedad_minima) <= Number(antiguedad))
  ));

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField select size="small" label="Categoría" value={categoria} sx={{ minWidth: 145 }}
          onChange={(event) => setCategoria(event.target.value)}>
          <MenuItem value="">Todas</MenuItem>
          <MenuItem value="NUEVO">Nuevo</MenuItem>
          <MenuItem value="RENOVACION">Renovación</MenuItem>
        </TextField>
        <TextField size="small" type="number" label="Salario (Gs.)" value={salario} onChange={(event) => setSalario(event.target.value)} />
        <TextField size="small" type="number" label="Antigüedad (meses)" value={antiguedad} onChange={(event) => setAntiguedad(event.target.value)} />
      </Stack>
      <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 620 }}>
        <Table size="small" stickyHeader aria-label="Reglas de endeudamiento" sx={{ minWidth: 1000 }}>
          <TableHead>
            <TableRow>
              <TableCell>Regla</TableCell><TableCell>Categoría</TableCell>
              {campos.map((campo) => <TableCell key={campo.clave} align="right">{campo.titulo}</TableCell>)}
              <TableCell>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filas.map(({ regla, indice }) => {
              const original = origenes.get(regla.origen_id);
              return (
                <TableRow key={regla.origen_id ?? `nueva-${indice}`} hover>
                  <TableCell component="th" scope="row">{indice + 1}{originales && !original && " · Nueva"}</TableCell>
                  <TableCell>
                    {categoriaPrestamo(regla.categoria)}
                    {original && original.categoria !== regla.categoria && (
                      <Typography variant="caption" display="block" color="text.secondary">Antes {categoriaPrestamo(original.categoria)}</Typography>
                    )}
                  </TableCell>
                  {campos.map(({ clave }) => (
                    <TableCell key={clave} align="right">
                      {numero.format(Number(regla[clave]))}
                      {original && Number(original[clave]) !== Number(regla[clave]) && (
                        <Typography variant="caption" display="block" color="text.secondary">Antes {numero.format(Number(original[clave]))}</Typography>
                      )}
                    </TableCell>
                  ))}
                  <TableCell sx={{ whiteSpace: "nowrap" }}>
                    <Button size="small" onClick={() => onEdit(indice)} aria-label={`${onRemove ? "Editar" : "Ver"} regla ${indice + 1}`}>
                      {onRemove ? "Editar" : "Ver"}
                    </Button>
                    {onRemove && <Button size="small" color="error" onClick={() => onRemove(indice)}
                      aria-label={`Quitar regla ${indice + 1} del borrador`}>Quitar</Button>}
                  </TableCell>
                </TableRow>
              );
            })}
            {filas.length === 0 && <TableRow><TableCell colSpan={10} align="center">No hay reglas para mostrar.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
}
