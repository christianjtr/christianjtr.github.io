import { z } from 'astro/zod';

enum EXPERIMENT_ROLE {
    AUTHOR = 'Author',
    CONTRIBUTOR = 'Contributor'
}

export type ExperimentRole = `${EXPERIMENT_ROLE}`;

export const ExperimentSchema = z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    image: z.string(),
    tags: z.array(z.string()),
    role: z.enum(EXPERIMENT_ROLE),
    category: z.string(),
    topic: z.string(),
    type: z.string(),
    url: z.url().nullable(),
    section: z.literal('experiments'),
    display: z.boolean(),
    isSandbox: z.boolean(),
    pinnedOrder: z.number().int().positive().optional(),
    abstract: z.string().optional(),
    year: z.number().optional(),
    isWIP: z.boolean().optional(),
    status: z.enum(['active', 'on_hold', 'completed']).optional()
});

export type Experiment = z.infer<typeof ExperimentSchema>;
