import type {
  ReactNode,
  TextareaHTMLAttributes,
} from "react";

interface FormFieldProps {
  label?: string | undefined;
  htmlFor?: string | undefined;
  required?: boolean | undefined;
  error?: string | undefined;
  hint?: string | undefined;
  children: ReactNode;
}

export function FormField({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div className="ui-form-field">
      {label && (
        <label htmlFor={htmlFor}>
          {label}

          {required && (
            <span className="ui-required">
              {" "}*
            </span>
          )}
        </label>
      )}

      {children}

      {hint && (
        <small className="ui-field-hint">
          {hint}
        </small>
      )}

      {error && (
        <small
          className="ui-field-error"
          role="alert"
        >
          {error}
        </small>
      )}
    </div>
  );
}

export function FormActions({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="ui-form-actions">
      {children}
    </div>
  );
}

export function Textarea({
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`ui-input ui-textarea ${className}`}
    />
  );
}

export default FormField;