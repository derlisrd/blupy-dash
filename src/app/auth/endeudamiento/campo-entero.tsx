import { useLayoutEffect, useRef, type ChangeEvent } from "react";
import { TextField } from "@mui/material";

function separarMiles(digitos: string): string {
  return digitos.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export default function CampoEntero({ label, value, onChange, min = 0, max, readOnly = false }: {
  label: string;
  value: string | number;
  onChange: (digitos: string) => void;
  min?: number;
  max?: number;
  readOnly?: boolean;
}) {
  const cursor = useRef<{ input: HTMLInputElement | HTMLTextAreaElement; posicion: number } | null>(null);
  const digitosActuales = String(value);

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
    if (digitos === digitosActuales && inputType === "deleteContentBackward" && visible[posicion - 1] === ".") posicion--;
    cursor.current = { input, posicion };

    let error = "";
    if (digitos && Number(digitos) < min) error = `Ingresá un valor de al menos ${min}.`;
    if (digitos && max !== undefined && Number(digitos) > max) error = `El máximo es ${separarMiles(String(max))}.`;
    input.setCustomValidity(error);
    onChange(digitos);
  };

  return <TextField required label={label} value={separarMiles(digitosActuales)} onChange={cambiar}
    slotProps={{ htmlInput: { inputMode: "numeric", readOnly } }} />;
}
