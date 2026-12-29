import {
  useId,
  type SelectHTMLAttributes,
} from "react";

import { FormField } from "./FormControls";

interface SelectOption {
  label: string;
  value: string;
}

interface SelectProps
  extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options?: SelectOption[];
  placeholder?: string;
}

export function Select({
  label,
  error,
  hint,
  id,
  required,
  options,
  placeholder,
  children,
  className = "",
  ...props
}: SelectProps) {
  const generatedId = useId();

  const selectId = id || generatedId;

  return (
    <FormField
      label={label}
      htmlFor={selectId}
      required={required}
      error={error}
      hint={hint}
    >
      <select
        {...props}
        id={selectId}
        required={required}
        aria-invalid={Boolean(error)}
        className={`ui-input ${className}`}
      >
        {placeholder && (
          <option value="">
            {placeholder}
          </option>
        )}

        {options?.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}

        {children}
      </select>
    </FormField>
  );
}

export default Select;