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
                getVoices: () => voices,
                addEventListener: () => {},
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

test('speaks each localized page with a matching feminine voice when available', async ({ page }) => {
    const localizedVoices = [
        { locale: 'en', name: 'Google US English Female (Natural)' },
        { locale: 'es', name: 'Mónica' },
        { locale: 'fr', name: 'Amélie' }
    ];

    for (const { locale, name } of localizedVoices) {
        await page.goto(`/${locale}/`);
        await page.locator('#accessibility-trigger').click();
        await page.locator('#accessibility-read-aloud').click();

        await expect.poll(async () => (await spokenUtterances(page)).length).toBeGreaterThan(0);
        expect((await spokenUtterances(page))[0]).toEqual({ language: locale, voice: name });
    }
});
