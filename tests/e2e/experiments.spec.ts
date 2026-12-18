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

test('shuffles only unpinned experiments', async ({ page }) => {
    await page.goto('/es/?shuffle-test=low');
    const firstOrder = await experimentIds(page);

    await page.goto('/es/?shuffle-test=high');
    const secondOrder = await experimentIds(page);

    expect(firstOrder.slice(0, 5)).toEqual(pinnedExperimentIds);
    expect(secondOrder.slice(0, 5)).toEqual(pinnedExperimentIds);
    expect(firstOrder.slice(5)).not.toEqual(secondOrder.slice(5));
    expect([...firstOrder].sort()).toEqual([...secondOrder].sort());
});

test('experiment cards respond to keyboard focus without moving under reduced motion', async ({ page }) => {
    await page.goto('/en/');
    const card = page.locator('.experiment-card').first();
    await card.getByRole('link').focus();
    expect(await card.evaluate((element) => getComputedStyle(element).transform)).not.toBe('none');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(card).toHaveCSS('transform', 'none');
});

test('technology stack reveals its tools on keyboard focus', async ({ page }) => {
    await page.goto('/en/');

    const pillar = page.locator('.pillar-card').first();
    const skillId = await pillar.evaluate((element) =>
        Array.from(element.classList).find((className) => className.startsWith('pilar-'))?.slice(6)
    );
    expect(skillId).toBeTruthy();

    await pillar.focus();
    await expect(page.locator(`.topics-${skillId}`)).toBeVisible();
    await expect(pillar).toHaveCSS('outline-style', 'solid');
});

test('topic filters still match cards', async ({ page }) => {
    await page.goto('/en/');

    const topicFilter = page.locator('.topic-filter').first();
    const topic = await topicFilter.inputValue();
    await page.locator('.topic-badge').first().click();

    const visibleCards = page.locator('.experiment-card:not([hidden])');
    await expect(visibleCards).not.toHaveCount(0);
    expect(
        await visibleCards.evaluateAll(
            (cards, selectedTopic: string) =>
                cards.every((card) => (card as HTMLElement).dataset.topic === selectedTopic),
            topic
        )
    ).toBe(true);
});
