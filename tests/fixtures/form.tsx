import { createRoot } from 'react-dom/client';
import { FormikConsumer } from 'formik';
import App from '../../src/App';

createRoot(document.getElementById('root')!).render(
    <App>
        <FormikConsumer>
            {({ touched, values, isSubmitting }) => {
                // JSON пропускает свойства со значением undefined.
                const undefinedFields = Object.keys(values)
                    .filter((key) => values[key] === undefined)
                    .sort();
                const state = {
                    touched,
                    values,
                    undefinedFields,
                    isSubmitting,
                };
                return (
                    <output data-testid='form-state' hidden>
                        {JSON.stringify(state)}
                    </output>
                );
            }}
        </FormikConsumer>
    </App>
);
