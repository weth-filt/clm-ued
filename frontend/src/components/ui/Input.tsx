import {
  useId,
  type InputHTMLAttributes,
} from "react";

import { FormField } from "./FormControls";

interface InputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({
  label,
  error,
  hint,
  id,
  required,
  className = "",
  ...props
}: InputProps) {
  const generatedId = useId();

  const inputId = id || generatedId;

  return (
    <FormField
      label={label}
      htmlFor={inputId}
      required={required}
      error={error}
      hint={hint}
    >
      <input
        {...props}
        id={inputId}
        required={required}
        aria-invalid={Boolean(error)}
        className={[
          "ui-input",
          error ? "ui-input-error" : "",
          className,
        ].join(" ")}
      />
    </FormField>
  );
}

export default Input;