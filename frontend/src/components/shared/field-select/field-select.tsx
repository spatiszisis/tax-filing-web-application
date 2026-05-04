import { useFormContext } from "react-hook-form";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CommonFieldProps, FieldItem } from "../_common/type";

type FieldSelectProps = { items: FieldItem[] } & CommonFieldProps<string>;

export const FieldSelect = ({
  items,
  name,
  label,
  description,
  required,
  placeholder,
  defaultValue = "",
  unregister,
}: FieldSelectProps) => {
  const form = useFormContext();

  return (
    <FormField
      control={form.control}
      name={name}
      defaultValue={defaultValue}
      shouldUnregister={unregister}
      render={({ field }) => (
        <FormItem>
          {label ? (
            <FormLabel>
              {label}
              {required ? " *" : null}
            </FormLabel>
          ) : null}
          <Select value={field.value} onValueChange={field.onChange} defaultValue={defaultValue}>
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {items.map((item, index) => (
                <SelectItem key={`${item.value}-${index}`} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {description ? <FormDescription>{description}</FormDescription> : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
