export interface SpeechVoiceCandidate {
    name: string;
    lang: string;
    default?: boolean;
    gender?: string;
}

const feminineVoiceNames: Record<string, RegExp> = {
    en: /\b(?:ava|aria|jenny|samantha|victoria|karen|moira|tessa|fiona|susan|zira|emily|emma|allison|hazel|sara)\b/i,
    es: /\b(?:paulina|mónica|monica|sofía|sofia|lucía|lucia|elena|laura|camila|lupe|sabina|carmen|helena|dalia|marta|lola|irene)\b/i,
    fr: /\b(?:amélie|amelie|audrey|céline|celine|julie|léa|lea|marie|denise|éloïse|eloise|juliette)\b/i
};
const explicitFeminineVoicePattern = /\b(?:female|woman|girl)\b/i;
const naturalVoicePattern = /natural|enhanced|premium|neural|online/i;

const normalizeLanguage = (language: string) =>
    language.trim().replaceAll('_', '-').toLowerCase();

export function getPreferredSpeechVoice<T extends SpeechVoiceCandidate>(
    voices: readonly T[],
    pageLanguage: string
): T | undefined {
    const normalizedPageLanguage = normalizeLanguage(pageLanguage);
    const baseLanguage = normalizedPageLanguage.split('-')[0];

    if (!baseLanguage) {
        return undefined;
    }

    const matchingVoices = voices.filter((voice) => {
        const voiceLanguage = normalizeLanguage(voice.lang);
        return voiceLanguage === normalizedPageLanguage || voiceLanguage.split('-')[0] === baseLanguage;
    });

    const feminineNamePattern = feminineVoiceNames[baseLanguage];
    const isFeminineVoice = (voice: T) => {
        if (voice.gender) {
            return voice.gender.toLowerCase() === 'female' || voice.gender.toLowerCase() === 'feminine';
        }

        return explicitFeminineVoicePattern.test(voice.name) || feminineNamePattern?.test(voice.name) === true;
    };

    return matchingVoices.sort((a, b) => {
        const score = (voice: T) =>
            (isFeminineVoice(voice) ? 100 : 0)
            + (normalizeLanguage(voice.lang) === normalizedPageLanguage ? 20 : 0)
            + (naturalVoicePattern.test(voice.name) ? 10 : 0)
            + (voice.default ? 1 : 0);

        return score(b) - score(a);
    })[0];
}
