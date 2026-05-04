import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import type { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/text-area";
import type { ComponentProps } from "react";
import { useFormContext } from "react-hook-form";
import type { CommonFieldProps } from "../_common/type";

type TextFieldProps = CommonFieldProps<string> &
  Pick<ComponentProps<typeof Input>, "className"> & {
    disabled?: boolean;
  };

export const FieldTextArea = ({
  name,
  label,
  description,
  required,
  placeholder,
  defaultValue = "",
  unregister,
  className,
  disabled,
}: TextFieldProps) => {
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
            <Textarea {...field} className={className} placeholder={placeholder} />
          </FormControl>
          {description ? <FormDescription>{description}</FormDescription> : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
