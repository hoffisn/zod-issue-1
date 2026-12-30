import { useState, type PropsWithChildren } from 'react';
import { Formik, Form } from 'formik';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import { toFormikValidate } from 'zod-formik-adapter';
import { FormikTextField } from './components/FormikTextField';
import { FormikNumberField } from './components/FormikNumberField';
import { schema, type Values } from './formSchema';
import { parseInitialValues } from './parseInitialValues';

const Page = styled('main')({
    'maxWidth': 440,
    'margin': '5rem auto',
    'padding': '2rem',
    'background': 'white',
    'borderRadius': '12px',
    '@media (max-width: 520px)': { margin: '1rem', padding: '1.5rem' },
});

const Title = styled('h1')({ marginTop: 0 });

const StyledForm = styled(Form)({
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
});

const Result = styled('section')({
    marginTop: '2rem',
    overflowWrap: 'anywhere',
});

const values: Values = { number: -1 };
const initialValues = parseInitialValues(schema.shape, values);

export default function App({ children }: PropsWithChildren) {
    const [submitted, setSubmitted] = useState<Values | null>(null);
    return (
        <Page>
            <Title>Пример формы</Title>
            <p>Введите текст и число.</p>
            <Formik
                initialValues={initialValues}
                validate={toFormikValidate(schema)}
                onSubmit={(values, { setSubmitting }) => {
                    setSubmitted(values);
                    setSubmitting(false);
                }}
            >
                <StyledForm noValidate>
                    <FormikTextField name='text' label='Текст' fullWidth />
                    <FormikNumberField name='number' label='Число' fullWidth />
                    <Button type='submit' variant='contained'>
                        Отправить
                    </Button>
                    {children}
                </StyledForm>
            </Formik>
            {submitted && (
                <Result aria-label='Отправленные данные'>
                    <h2>Отправленные данные</h2>
                    <p>
                        Текст: <strong>{submitted.text}</strong>
                    </p>
                    <p>
                        Число: <strong>{submitted.number}</strong>
                    </p>
                </Result>
            )}
        </Page>
    );
}
