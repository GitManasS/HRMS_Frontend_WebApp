import React from "react";
import { FormControl, FormHelperText, InputLabel, MenuItem, Select, TextField } from "@mui/material";
import { Controller } from "react-hook-form";

export default function FormField({ control, name, label, type = "text", required, options, helperText, rules, ...rest }) {
  const mergedRules = { ...(required ? { required: `${label} is required` } : {}), ...(rules || {}) };
  return (
    <Controller
      name={name}
      control={control}
      rules={mergedRules}
      render={({ field, fieldState }) => {
        if (type === "select") {
          return (
            <FormControl fullWidth size={rest.size || "small"} error={!!fieldState.error}>
              <InputLabel shrink>{label}{required && " *"}</InputLabel>
              <Select {...field} label={`${label}${required ? " *" : ""}`} {...rest}>
                {options?.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
              </Select>
              <FormHelperText>{fieldState.error?.message || helperText}</FormHelperText>
            </FormControl>
          );
        }
        return (
          <TextField
            {...field}
            size={rest.size || "small"}
            fullWidth
            type={type}
            label={`${label}${required ? " *" : ""}`}
            error={!!fieldState.error}
            helperText={fieldState.error?.message || helperText}
            InputLabelProps={type === "date" || type === "month" ? { shrink: true } : undefined}
            {...rest}
          />
        );
      }}
    />
  );
}
