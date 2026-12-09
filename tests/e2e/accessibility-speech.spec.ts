import { expect, test, type Page } from '@playwright/test';

interface SpokenUtterance {
    language: string;
    voice: string | null;
}

const spokenUtterances = async (page: Page) =>
    page.evaluate(() => {
        const testWindow = window as Window & { __spokenUtterances?: SpokenUtterance[] };
        return testWindow.__spokenUtterances ?? [];
    });

test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
        const voices = [
            { name: 'Google US English Female (Natural)', lang: 'en-US' },
            { name: 'Mónica', lang: 'es-ES' },
            { name: 'Jorge', lang: 'es-ES' },
            { name: 'Amélie', lang: 'fr-FR' }
        ];
        let availableVoices = new URLSearchParams(location.search).has('delayed-voices') ? [] : voices;
        const voiceListeners = new Set<(event: Event) => void>();
        let delayedVoiceEventScheduled = false;
        const testWindow = window as Window & { __spokenUtterances?: SpokenUtterance[] };
        testWindow.__spokenUtterances = [];

        class MockSpeechSynthesisUtterance {
            lang = '';
            voice: (typeof voices)[number] | null = null;
            rate = 1;
            onend: (() => void) | null = null;
            onerror: (() => void) | null = null;

            constructor(public text: string) {}
        }

        Object.defineProperty(window, 'SpeechSynthesisUtterance', {
            configurable: true,
            value: MockSpeechSynthesisUtterance
        });
        Object.defineProperty(window, 'speechSynthesis', {
            configurable: true,
            value: {
                getVoices: () => availableVoices,
                addEventListener: (type: string, listener: (event: Event) => void) => {
                    if (type !== 'voiceschanged') return;
                    voiceListeners.add(listener);
                    if (availableVoices.length === 0 && voiceListeners.size >= 2 && !delayedVoiceEventScheduled) {
                        delayedVoiceEventScheduled = true;
                        window.setTimeout(() => {
                            availableVoices = voices;
                            const event = new Event('voiceschanged');
                            voiceListeners.forEach((registeredListener) => registeredListener(event));
                        }, 25);
                    }
                },
                removeEventListener: (type: string, listener: (event: Event) => void) => {
                    if (type === 'voiceschanged') voiceListeners.delete(listener);
                },
                speak: (utterance: MockSpeechSynthesisUtterance) => {
                    const capturedUtterances = testWindow.__spokenUtterances ?? [];
                    capturedUtterances.push({
                        language: utterance.lang,
                        voice: utterance.voice?.name ?? null
                    });
                    testWindow.__spokenUtterances = capturedUtterances;
                },
                cancel: () => {}
            }
        });
    });
});

test('waits for Chrome voices to load before selecting the page language', async ({ page }) => {
    await page.goto('/es/?delayed-voices=1');
    await page.locator('#accessibility-trigger').click();
    await page.locator('#accessibility-read-aloud').click();

    await expect.poll(async () => (await spokenUtterances(page))[0] ?? null).toEqual({
        language: 'es-ES',
        voice: 'Mónica'
    });
});

test('speaks each localized page with a matching feminine voice when available', async ({ page }) => {
    const localizedVoices = [
        { locale: 'en', language: 'en-US', name: 'Google US English Female (Natural)' },
        { locale: 'es', language: 'es-ES', name: 'Mónica' },
        { locale: 'fr', language: 'fr-FR', name: 'Amélie' }
    ];

    for (const { locale, language, name } of localizedVoices) {
        await page.goto(`/${locale}/`);
        await page.locator('#accessibility-trigger').click();
        await page.locator('#accessibility-read-aloud').click();

        await expect.poll(async () => (await spokenUtterances(page)).length).toBeGreaterThan(0);
        expect((await spokenUtterances(page))[0]).toEqual({ language, voice: name });
    }
});
