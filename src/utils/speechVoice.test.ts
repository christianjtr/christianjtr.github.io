import { describe, expect, it } from 'vitest';
import { getPreferredSpeechVoice, type SpeechVoiceCandidate } from './speechVoice';

describe('speech voice selection', () => {
    it('prefers a feminine voice that matches the page language', () => {
        const englishVoice = { name: 'Google US English Female (Natural)', lang: 'en-US' };
        const spanishFemaleVoice = { name: 'Mónica', lang: 'es-ES' };
        const spanishMaleVoice = { name: 'Jorge', lang: 'es-ES' };

        expect(
            getPreferredSpeechVoice([englishVoice, spanishMaleVoice, spanishFemaleVoice], 'es')
        ).toBe(spanishFemaleVoice);
    });

    it('does not choose a voice from a different language when none match', () => {
        const englishVoice = { name: 'Samantha', lang: 'en-US' };

        expect(getPreferredSpeechVoice([englishVoice], 'fr')).toBeUndefined();
    });

    it('accepts regional language tags with underscores', () => {
        const spanishVoice: SpeechVoiceCandidate = {
            name: 'Microsoft Helena Online (Natural)',
            lang: 'es_ES'
        };

        expect(getPreferredSpeechVoice([spanishVoice], 'es-ES')).toBe(spanishVoice);
    });
});
