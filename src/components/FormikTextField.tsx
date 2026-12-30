import type { TextFieldProps } from '@mui/material/TextField';
import { useCallback, type ChangeEvent } from 'react';
import { TextField } from './text-field';
import { useFormField } from './useFormField';

type FormikTextFieldProps = Omit<
    TextFieldProps,
    'name' | 'value' | 'onChange' | 'onBlur'
> & {
    name: string;
};

export function FormikTextField({
    name,
    helperText,
    ...restProps
}: FormikTextFieldProps) {
    const { field, clear, error } = useFormField<string>(name);
    const handleChange = useCallback(
        (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            if (event.target.value === '') {
                clear();
            } else {
                field.onChange(event);
            }
        },
        [clear, field.onChange]
    );
    return (
        <TextField
            {...restProps}
            {...field}
            value={field.value ?? ''}
            onChange={handleChange}
            error={Boolean(error)}
            helperText={error ?? helperText}
        />
    );
}
