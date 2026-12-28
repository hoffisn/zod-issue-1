import type { z } from 'zod';

type Fields = Record<string, z.ZodType>;

// При неудаче в черновике остаётся значение API, даже если его тип
// отличается от выходного типа схемы. Отсутствующий ключ даёт undefined.
type Draft<Shape extends Fields, Input> = {
    [Key in keyof Shape]:
        | z.output<Shape[Key]>
        | (Key extends keyof Input ? Input[Key] : undefined);
};

export function parseInitialValues<
    Shape extends Fields,
    Input extends Record<string, unknown>,
>(shape: Shape, input: Input): Draft<Shape, Input> {
    const entries = Object.entries(shape).map(([key, field]) => {
        const raw = Object.hasOwn(input, key) ? input[key] : undefined;
        const result = field.safeParse(raw);
        return [key, result.success ? result.data : raw] as const;
    });

    // Object.fromEntries теряет связь между ключом и типом конкретного поля.
    return Object.fromEntries(entries) as Draft<Shape, Input>;
}
