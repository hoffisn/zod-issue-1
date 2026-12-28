import { z } from 'zod';

export const schema = z.object({
    text: z.string().trim().min(1),
    number: z.number().min(0),
});

export type Values = Partial<z.input<typeof schema>>;
