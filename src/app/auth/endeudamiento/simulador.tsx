import { useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Alert, Box, Button, Chip, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import API from "@/services";
import type { Categoria, EntradaSimulacion, ResultadoSimulacion } from "@/services/dto/prestamos/endeudamiento";
import { importe, tasaPrestamo } from "../solicitudes-prestamos/formatos";

function separarMiles(digitos: string): string {
  return digitos.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function CampoEntero({ label, value, onChange, min = 0, max }: {
  label: string;
  value: string;
  onChange: (digitos: string) => void;
  min?: number;
  max?: number;
}) {
  const cursor = useRef<{ input: HTMLInputElement | HTMLTextAreaElement; posicion: number } | null>(null);

  useLayoutEffect(() => {
    if (!cursor.current) return;
    const { input, posicion } = cursor.current;
    input.setSelectionRange(posicion, posicion);
    cursor.current = null;
  });

  const cambiar = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const input = event.target;
    if (!/^[\d.\s]*$/.test(input.value)) return;

    const digitos = input.value.replace(/[.\s]/g, "").replace(/^0+(?=\d)/, "");
    const visible = separarMiles(digitos);
    const derecha = input.value.slice(input.selectionStart ?? input.value.length).replace(/\D/g, "").length;
    let posicion = visible.length;
    for (let restantes = derecha; posicion > 0 && restantes > 0; posicion--) {
      if (visible[posicion - 1] !== ".") restantes--;
    }

    const { inputType } = event.nativeEvent as InputEvent;
    if (digitos === value && inputType === "deleteContentBackward" && visible[posicion - 1] === ".") posicion--;
    cursor.current = { input, posicion };

    let error = "";
    if (digitos && Number(digitos) < min) error = `Ingresá un valor de al menos ${min}.`;
    if (digitos && max !== undefined && Number(digitos) > max) error = `El máximo es ${separarMiles(String(max))}.`;
    input.setCustomValidity(error);
    onChange(digitos);
  };

  return <TextField required label={label} value={separarMiles(value)} onChange={cambiar}
    slotProps={{ htmlInput: { inputMode: "numeric" } }} />;
}

function Resultado({ titulo, resultado }: { titulo: string; resultado: ResultadoSimulacion }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, flex: 1 }}>
      <Stack spacing={1}>
        <Typography variant="h6" component="h3">{titulo}</Typography>
        {"error" in resultado ? <Alert severity="warning">{resultado.error}</Alert> : (
          <>
            <Chip size="small" sx={{ alignSelf: "flex-start" }}
              color={resultado.cotizacion.cumple_limites ? "success" : "warning"}
              label={resultado.cotizacion.cumple_limites ? "Cumple los límites" : "Excede los límites"} />
            <Typography variant="body2" color="text.secondary">
              Rango aplicado de {importe(resultado.regla.salario_minimo, "PYG")} a {importe(resultado.regla.salario_maximo, "PYG")}
              {` · Desde ${resultado.regla.antiguedad_minima} meses`}
            </Typography>
            <Box component="dl" sx={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 1 }}>
              <Typography component="dt">Capital máximo</Typography>
              <Typography component="dd" sx={{ m: 0 }}>{importe(resultado.cotizacion.capital_maximo, "PYG")}</Typography>
              <Typography component="dt">Capacidad mensual</Typography>
              <Typography component="dd" sx={{ m: 0 }}>{importe(resultado.cotizacion.capacidad_disponible_mensual, "PYG")}</Typography>
              <Typography component="dt">Tasa nominal anual</Typography>
              <Typography component="dd" sx={{ m: 0 }}>{tasaPrestamo(String(resultado.cotizacion.tasa_nominal_anual))}</Typography>
              <Typography component="dt">Cuota estimada</Typography>
              <Typography component="dd" sx={{ m: 0 }}>{importe(resultado.cotizacion.cuota_estimada, "PYG")}</Typography>
              <Typography component="dt">Total estimado</Typography>
              <Typography component="dd" sx={{ m: 0 }}>{importe(resultado.cotizacion.total_estimado, "PYG")}</Typography>
            </Box>
          </>
        )}
      </Stack>
    </Paper>
  );
}

export default function Simulador({ revision, version, plazos, hayBorrador }: {
  revision: number; version: number; plazos: number[]; hayBorrador: boolean;
}) {
  const [entrada, setEntrada] = useState<EntradaSimulacion>({
    categoria: "NUEVO", antiguedad_meses: "", salario: "", monto: "",
    cuotas: String(plazos[0] ?? ""), cuotas_vigentes: "0",
  });
  const simular = useMutation({ mutationFn: () => API.endeudamiento.simular(revision, entrada) });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    simular.mutate();
  };
  const actualizar = <K extends keyof EntradaSimulacion>(campo: K, valor: EntradaSimulacion[K]) => {
    simular.reset();
    setEntrada((actual) => ({ ...actual, [campo]: valor }));
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h6" component="h2">Simular cotización</Typography>
      {!hayBorrador && <Alert severity="info">Guardá un borrador para comparar sus resultados con la versión vigente.</Alert>}
      {plazos.length === 0 && <Alert severity="warning">No hay plazos con tasa configurada.</Alert>}
      <Box component="form" onSubmit={submit}>
        <Box component="fieldset" disabled={simular.isPending} sx={{
          m: 0, p: 0, border: 0, minWidth: 0, display: "grid", gap: 2,
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" },
        }}>
          <TextField select label="Categoría" value={entrada.categoria}
            onChange={(event) => actualizar("categoria", event.target.value as Categoria)}>
            <MenuItem value="NUEVO">Nuevo</MenuItem><MenuItem value="RENOVACION">Renovación</MenuItem>
          </TextField>
          <CampoEntero label="Salario (Gs.)" value={entrada.salario} min={1} onChange={(valor) => actualizar("salario", valor)} />
          <CampoEntero label="Antigüedad (meses)" value={entrada.antiguedad_meses} max={65535}
            onChange={(valor) => actualizar("antiguedad_meses", valor)} />
          <CampoEntero label="Monto (Gs.)" value={entrada.monto} min={1} onChange={(valor) => actualizar("monto", valor)} />
          <TextField select label="Plazo (cuotas)" value={entrada.cuotas} onChange={(event) => actualizar("cuotas", event.target.value)}>
            {plazos.map((plazo) => <MenuItem key={plazo} value={String(plazo)}>{plazo}</MenuItem>)}
          </TextField>
          {entrada.categoria === "RENOVACION" && (
            <CampoEntero label="Cuotas vigentes por mes (Gs.)" value={entrada.cuotas_vigentes}
              onChange={(valor) => actualizar("cuotas_vigentes", valor)} />
          )}
        </Box>
        <Button type="submit" variant="contained" sx={{ mt: 2 }} disabled={simular.isPending || plazos.length === 0}>
          {simular.isPending ? "Calculando…" : "Calcular"}
        </Button>
      </Box>
      {simular.isError && <Alert severity="error">{simular.error.message}</Alert>}
      {simular.data && (
        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <Resultado titulo={`Versión vigente ${version}`} resultado={simular.data.vigente} />
          {simular.data.borrador && <Resultado titulo="Borrador guardado" resultado={simular.data.borrador} />}
        </Stack>
      )}
    </Stack>
  );
}
