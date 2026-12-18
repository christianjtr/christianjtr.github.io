// Runtime validation coverage for: pinned and randomized experiment ordering
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { orderExperiments } from './experimentOrder';

interface ExperimentMetadata {
    id: string;
    pinnedOrder?: number;
}

const pinnedExperimentIds = [
    'tool-development-workflow',
    'tool-ai-interview-companion',
    'experiment-rag-three-ways',
    'project-agent-orchestrator',
    'experiment-tasklane-local-first-kanban',
    'experiment-data-visualization-error-reporting-chart'
];

const locales = ['es', 'en', 'fr'] as const;

const readExperiments = (locale: (typeof locales)[number]): ExperimentMetadata[] => {
    const path = new URL(`../content/${locale}/experiments.json`, import.meta.url);
    return JSON.parse(readFileSync(path, 'utf8'));
};

describe('experiment ordering', () => {
    it('keeps the same six experiments pinned in order across locales', () => {
        for (const locale of locales) {
            const pinned = readExperiments(locale)
                .filter((experiment) => experiment.pinnedOrder !== undefined)
                .sort((a, b) => (a.pinnedOrder ?? 0) - (b.pinnedOrder ?? 0));

            expect(pinned).toHaveLength(6);
            expect(pinned.map(({ id }) => id)).toEqual(pinnedExperimentIds);
            expect(pinned.map(({ pinnedOrder }) => pinnedOrder)).toEqual([1, 2, 3, 4, 5, 6]);
        }
    });

    it('keeps pinned experiments fixed and shuffles only the remaining cards', () => {
        const experiments = [
            { id: 'random-a' },
            { id: 'pinned-second', pinnedOrder: 2 },
            { id: 'random-b' },
            { id: 'pinned-first', pinnedOrder: 1 },
            { id: 'random-c' },
            { id: 'random-d' }
        ];

        const firstOrder = orderExperiments(experiments, () => 0);
        const secondOrder = orderExperiments(experiments, () => 0.999999);
        const pinnedIds = ['pinned-first', 'pinned-second'];

        expect(firstOrder.slice(0, 2).map(({ id }) => id)).toEqual(pinnedIds);
        expect(secondOrder.slice(0, 2).map(({ id }) => id)).toEqual(pinnedIds);
        expect(firstOrder.slice(2).map(({ id }) => id)).not.toEqual(secondOrder.slice(2).map(({ id }) => id));
        expect(new Set(firstOrder.map(({ id }) => id))).toEqual(new Set(experiments.map(({ id }) => id)));
        expect(new Set(secondOrder.map(({ id }) => id))).toEqual(new Set(experiments.map(({ id }) => id)));
    });
});
