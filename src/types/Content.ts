import { i18nLocalesConfig } from '../../i18n.config.mjs';

export enum CONTENT {
    COMMON = "common",
    CREDENTIALS = "credentials",
    EXPERIMENTS = "experiments",
    PROJECTS = "projects",
    WORKCASESTUDY = "workcasestudy"
}
export type ContentType = `${CONTENT}`;

export const contentDataEntries = i18nLocalesConfig.locales;
export type ContentDataEntryType = (typeof i18nLocalesConfig.locales)[number];
