import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ProfilePromptStrings } from './profilePromptGenerator';
import { getProfilePrompt, getProfileUrlPrompt } from './profilePromptGenerator';

const locales = ['en', 'es', 'fr'] as const;
const llmsUrl = 'https://christianjtr.github.io/llms.txt';
const profileText = '# Candidate profile';

describe('profile prompt generation', () => {
    it('includes the llms.txt URL, evaluation criteria, and localized response language in every locale', () => {
        for (const locale of locales) {
            const path = new URL(`../content/${locale}/common.json`, import.meta.url);
            const { common } = JSON.parse(readFileSync(path, 'utf8')) as {
                common: {
                    ai_prompt_system: string;
                    ai_prompt_context: string;
                    ai_prompt_read: string;
                    ai_prompt_task: string;
                    ai_instruction: string;
                };
            };
            const strings: ProfilePromptStrings = {
                system: common.ai_prompt_system,
                context: common.ai_prompt_context,
                read: common.ai_prompt_read,
                task: common.ai_prompt_task,
                instruction: common.ai_instruction,
            };

            const promptWithProfile = getProfilePrompt(profileText, strings, llmsUrl);
            const promptWithUrl = getProfileUrlPrompt(llmsUrl, strings);

            expect(promptWithProfile).toContain(llmsUrl);
            expect(promptWithProfile).toContain(profileText);
            expect(promptWithProfile).toContain(strings.task);
            expect(promptWithProfile).toContain(strings.instruction);
            expect(promptWithUrl).toContain(llmsUrl);
            expect(promptWithUrl).toContain(strings.task);
            expect(promptWithUrl).toContain(strings.instruction);
            expect(promptWithUrl).not.toContain('{url}');
        }
    });
});
