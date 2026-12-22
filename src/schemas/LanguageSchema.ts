import { z } from 'astro/zod';

export const LanguageSchema = z.object({
    id: z.string(),
    emoji: z.string(),
    name: z.string(),
    proficiency: z.string(),
    value: z.number().min(0).max(100)
});

export type Language = z.infer<typeof LanguageSchema>;
