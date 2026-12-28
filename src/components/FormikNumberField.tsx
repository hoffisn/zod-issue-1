import type { TextFieldProps } from '@mui/material/TextField';
import { useCallback, useState, type ChangeEvent } from 'react';
import z from 'zod';
import { TextField } from './text-field';
import { useFormField } from './useFormField';

type FormikNumberFieldProps = Omit<
    TextFieldProps,
    'name' | 'value' | 'onChange' | 'onBlur' | 'type'
> & {
    name: string;
};

export function FormikNumberField({
    name,
    helperText,
    ...restProps
}: FormikNumberFieldProps) {
    const { field, helpers, error } = useFormField<number | undefined>(name);
    const [stringValue, setStringValue] = useState(() =>
        String(field.value ?? '')
    );
    const handleChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>) => {
            const { value } = event.target;
            const normalizedValue = value.replace(/[^0-9.-]/g, '');
            setStringValue(normalizedValue);
            if (normalizedValue === '') {
                helpers.setValue(undefined);
                return;
            }
            const numberValue = z.coerce.number().safeParse(normalizedValue);
            if (numberValue.success) {
                helpers.setValue(numberValue.data);
                return;
            }
            helpers.setValue(NaN);
        },
        [helpers.setValue]
    );
    return (
        <TextField
            {...restProps}
            {...field}
            value={stringValue}
            onChange={handleChange}
            error={Boolean(error)}
            helperText={error ?? helperText}
        />
    );
}
