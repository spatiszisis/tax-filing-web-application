import type { ReactNode } from "react";

export type FieldItem = {
  value: string;
  label: string;
};

export type CommonFieldProps<T> = {
  defaultValue?: T;
  name: string;
  placeholder?: string;
  label?: string;
  description?: ReactNode;
  unregister?: boolean;
  required?: boolean;
  message?: boolean;
  loading?: boolean;
  disabled?: boolean;
  variant?: "default" | "editable";
};
