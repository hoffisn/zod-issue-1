import { useCallback } from 'react';
import { useField, useFormikContext } from 'formik';

export function useFormField<Value>(name: string) {
    const [field, meta, { setValue }] = useField<Value | undefined>(name);
    const { setValues } = useFormikContext<Record<string, unknown>>();

    const clear = useCallback(() => {
        // При обновлении одного поля Formik удаляет ключ со значением undefined.
        void setValues((values) => ({ ...values, [name]: undefined }));
    }, [name, setValues]);

    return {
        field,
        setValue,
        clear,
        error: meta.touched ? meta.error : undefined,
    };
}
