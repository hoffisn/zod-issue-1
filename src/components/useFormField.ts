import { useField, useFormikContext } from 'formik';

export function useFormField<Value>(name: string) {
    const [field, meta, helpers] = useField<Value>(name);
    const { submitCount } = useFormikContext();

    // При отправке в touched попадают только ключи текущего values.
    const showError = meta.touched || submitCount > 0;
    return { field, helpers, error: showError ? meta.error : undefined };
}
