import type { ComponentProps } from "react";
import { useFormContext } from "react-hook-form";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { CommonFieldProps } from "../_common/type";

type FieldTextProps = CommonFieldProps<string> &
  Pick<ComponentProps<typeof Input>, "className"> & {
    disabled?: boolean;
  };

export const FieldText = ({
  name,
  label,
  description,
  required,
  placeholder,
  defaultValue = "",
  unregister,
  className,
  disabled,
}: FieldTextProps) => {
  const form = useFormContext();

  return (
    <FormField
      control={form.control}
      name={name}
      defaultValue={defaultValue}
      shouldUnregister={unregister}
      disabled={disabled}
      render={({ field }) => (
        <FormItem>
          {label ? (
            <FormLabel>
              {label}
              {required ? " *" : null}
            </FormLabel>
          ) : null}
          <FormControl>
            <Input {...field} type="text" className={className} placeholder={placeholder} />
          </FormControl>
          {description ? <FormDescription>{description}</FormDescription> : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
