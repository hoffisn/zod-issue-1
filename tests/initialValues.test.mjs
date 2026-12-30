import { test } from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';
import { schema } from '../src/formSchema.ts';
import { parseInitialValues } from '../src/parseInitialValues.ts';

test('создаёт ключ пропущенного поля и сохраняет отрицательное число', () => {
    const initial = parseInitialValues(schema.shape, { number: -1 });
    assert.deepEqual(initial, { text: undefined, number: -1 });
    assert.equal(schema.safeParse(initial).success, false);
});

test('применяет trim независимо от ошибки числа, не меняя вход', () => {
    const raw = Object.freeze({ text: '  Пример  ', number: -1 });
    assert.deepEqual(parseInitialValues(schema.shape, raw), {
        text: 'Пример',
        number: -1,
    });
});

test('при ошибке после trim возвращает исходные пробелы', () => {
    const raw = { text: '   ', number: 0 };
    assert.deepEqual(parseInitialValues(schema.shape, raw), raw);
});

test('для валидной формы результат совпадает с полным разбором', () => {
    const raw = { text: ' ОК ', number: 0, extra: 'лишнее поле' };
    assert.deepEqual(parseInitialValues(schema.shape, raw), schema.parse(raw));
});

test('сохраняет исходные типы ошибочных полей без приведения', () => {
    const raw = { text: null, number: '7' };
    assert.deepEqual(parseInitialValues(schema.shape, raw), raw);
});

test('выполняет default и transform, сохраняет ноль и false', () => {
    const shape = {
        title: z.string().default('Черновик'),
        size: z.string().transform((value) => value.length),
        active: z.string().transform((value) => value === 'yes'),
        price: z.number().positive(),
    };
    const input = { size: '', active: 'no', price: -1 };
    assert.deepEqual(parseInitialValues(shape, input), {
        title: 'Черновик',
        size: 0,
        active: false,
        price: -1,
    });
});

test('успешный codec декодирует строку, неуспешный сохраняет оригинал', () => {
    const date = z.codec(z.iso.datetime(), z.date(), {
        decode: (value) => new Date(value),
        encode: (value) => value.toISOString(),
    });
    const iso = '2025-01-02T10:00:00.000Z';
    const result = parseInitialValues(
        { start: date, end: date },
        { start: iso, end: 'нет даты' }
    );
    assert.deepEqual(result, { start: new Date(iso), end: 'нет даты' });
});

test('не заменяет успешный результат undefined исходной строкой', () => {
    const shape = { note: z.string().transform(() => undefined) };
    assert.deepEqual(parseInitialValues(shape, { note: 'abc' }), {
        note: undefined,
    });
});

test('после ошибки на выходе codec сохраняет строку и декодирует соседнее поле', () => {
    const quantity = z.codec(z.string(), z.number().min(1), {
        decode: Number,
        encode: String,
    });
    const input = { first: '00', second: '12' };
    const result = parseInitialValues(
        { first: quantity, second: quantity },
        input
    );

    assert.deepEqual(result, { first: '00', second: 12 });
});

test('ошибка после transform возвращает исходное значение до trim', () => {
    const amount = z
        .string()
        .trim()
        .transform(Number)
        .pipe(z.number().positive());
    const result = parseInitialValues(
        { amount, title: z.string().trim() },
        { amount: ' -2 ', title: ' Пример ' }
    );

    assert.deepEqual(result, { amount: ' -2 ', title: 'Пример' });
});
