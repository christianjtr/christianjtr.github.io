import { expect, test, type Page } from '@playwright/test';

const pinnedExperimentIds = [
    'tool-development-workflow',
    'experiment-rag-three-ways',
    'project-agent-orchestrator',
    'experiment-tasklane-local-first-kanban',
    'experiment-data-visualization-error-reporting-chart'
];

const experimentIds = async (page: Page) =>
    page.locator('.experiment-card').evaluateAll((cards) =>
        cards.map((card) => (card as HTMLElement).dataset.experimentId ?? '')
    );

test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
        const mode = new URLSearchParams(window.location.search).get('shuffle-test');
        if (!mode) return;

        Math.random = () => mode === 'low' ? 0 : 0.999999;
    });
});

test('keeps the same five experiments pinned first in every locale', async ({ page }) => {
    for (const locale of ['es', 'en', 'fr']) {
        await page.goto(`/${locale}/?shuffle-test=low`);
        const ids = await experimentIds(page);

        expect(ids.slice(0, 5)).toEqual(pinnedExperimentIds);
        expect(new Set(ids).size).toBe(ids.length);
    }
});

test('shuffles only unpinned experiments and preserves WIP filtering', async ({ page }) => {
    await page.goto('/es/?shuffle-test=low');
    const firstOrder = await experimentIds(page);

    await page.goto('/es/?shuffle-test=high');
    const secondOrder = await experimentIds(page);

    expect(firstOrder.slice(0, 5)).toEqual(pinnedExperimentIds);
    expect(secondOrder.slice(0, 5)).toEqual(pinnedExperimentIds);
    expect(firstOrder.slice(5)).not.toEqual(secondOrder.slice(5));
    expect([...firstOrder].sort()).toEqual([...secondOrder].sort());

    await page.locator('.wip-filter').check();
    const visibleCards = page.locator('.experiment-card:not([hidden])');
    expect(await visibleCards.count()).toBeGreaterThan(0);
    expect(
        await visibleCards.evaluateAll((cards) =>
            cards.every((card) => (card as HTMLElement).dataset.wip === 'true')
        )
    ).toBe(true);
});
