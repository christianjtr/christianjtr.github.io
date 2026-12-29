import { z } from 'astro/zod';
import { LanguageSchema } from './LanguageSchema';
import { SubjectSchema } from './SubjectSchema';

const BaseSectionSchema = z.object({
    title: z.string(),
    subtitle: z.string(),
});

const HoobySchema = z.object({
    name: z.string(),
    emoji: z.string()
});

const CommonTextSchema = z.object({
    overview: z.string(),
    role: z.string(),
    contribuition: z.string(),
    technologies: z.string(),
    subjects: z.string(),
    showcased_at: z.string(),
    view_more: z.string(),
    countries_worked_in: z.string(),
    companies_worked_for: z.string(),
    key_areas: z.string(),
    interact_with: z.string(),
    key_contributions: z.string(),
    close_dialog: z.string(),
    ongoing: z.string(),
    cannot_load_content: z.string(),
    author: z.string(),
    contributor: z.string(),
    educational_level: z.string(),
    formal_studies_taken: z.string(),
    experiences: z.string(),
    list: z.string(),
    timeline: z.string(),
    flip_to_check_stack: z.string(),
    languages: z.string(),
    countries: z.string(),
    degrees: z.string(),
    filter_experience: z.string(),
    filter_topics: z.string(),
    filter_wip: z.string(),
    in_progress: z.string(),
    ideation: z.string(),
    evaluation: z.string(),
    reset_filters: z.string(),
    grid_view: z.string(),
    compact_view: z.string(),
    laboratory: z.string(),
    project_result_title: z.string(),
    project_visual: z.string(),
    expand_image: z.string(),
    stack: z.string(),
    ai_button_text: z.string(),
    ai_copied_text: z.string(),
    ai_instruction: z.string(),
    ai_summary_label: z.string(),
    ai_copy_option: z.string(),
    ai_open_menu: z.string(),
    ai_prompt_system: z.string(),
    ai_prompt_context: z.string(),
    ai_prompt_read: z.string(),
    ai_prompt_task: z.string(),
    abstract: z.string(),
    details_on_linkedin: z.string()
});

const OpenGraphSchema = z.object({
    title: z.string(),
    description: z.string()
});

const LocaleBannerSchema = z.object({
    message: z.string(),
    action: z.string()
});

const HeaderSchema = z.object({
    languages_title: z.string(),
    theme_toggle: z.string(),
    accessibility: z.object({
        title: z.string(),
        description: z.string(),
        open: z.string(),
        close: z.string(),
        text_size: z.string(),
        high_contrast: z.string(),
        read_aloud: z.string(),
        stop_reading: z.string(),
        reading: z.string(),
        reading_unsupported: z.string(),
        reading_error: z.string(),
        reading_voice_unavailable: z.string(),
        no_content: z.string(),
        reset: z.string(),
        preferences_error: z.string(),
    }),
    languages: z.array(z.object({
        locale: z.string(),
        name: z.string()
    })),
    main_sections: z.array(z.object({
        anchorId: z.string(),
        label: z.string(),
        active: z.boolean(),
        href: z.string().optional(),
        emphasized: z.boolean().optional()
    })),
    locale_banner: LocaleBannerSchema
});

const FooterSchema = z.object({
    powered_and_themed_by: z.string(),
    assets: z.string(),
});

const SectionSkillsSchema = BaseSectionSchema.extend({});
const SectionCredentialSchema = BaseSectionSchema.extend({});
const SectionProjectsSchema = BaseSectionSchema.extend({
    case_studies_title: z.string(),
    presented_at: z.string(),
});
const SectionExperimentsSchema = BaseSectionSchema.extend({
    github_cta: z.string(),
});

const SectionExperiencesSchema = BaseSectionSchema.extend({
    collaborated_with: z.string(),
    companies_across_regions: z.string(),
    companies_and_countries_lived_in: z.string(),
    academic_foundation: z.string(),
    countries: z.array(z.string()),
    key_areas: z.array(z.string()),
    full_countries: z.array(z.string()),
    key_studies: z.array(z.string()),
});

const SectionStudiesSchema = BaseSectionSchema.extend({
    key_subjects: z.array(z.string()),
    educational_level: z.string()
});

const MembershipSchema = z.object({
    id: z.string(),
    type: z.string(),
    organization: z.string(),
    imageURL: z.string(),
    degree: z.string().nullable(),
    showMembershipId: z.boolean(),
    member_no: z.string(),
    showURL: z.boolean(),
    url: z.url().nullable(),
    display: z.boolean(),
});

const SectionAboutSchema = z.object({
    greeting: z.string(),
    my_name: z.string(),
    my_name_template: z.string(),
    about_me_title: z.string(),
    about_me: z.string(),
    systems_thinking_mindset: z.string(),
    summary: z.string(),
    availability: z.string(),
    hobbies_title: z.string(),
    hobbies: z.array(HoobySchema),
    v_shaped_profile: z.string(),
    v_shaped_explanation: z.string(),
    language_tip: z.string(),
    linkedInURL: z.url(),
    githubURL: z.url(),
    avatar_messages: z.array(z.string()),
    languages: z.array(LanguageSchema),
    expertise: z.object({
        title: z.string(),
        subjects: z.array(SubjectSchema)
    }),
    memberships: z.array(MembershipSchema),
}).extend(BaseSectionSchema.shape);

export const AboutMeSchema = z.object({
    common: CommonTextSchema,
    header: HeaderSchema,
    open_graph: OpenGraphSchema,
    footer: FooterSchema,
    section_about: SectionAboutSchema,
    section_credentials: SectionCredentialSchema,
    section_skills: SectionSkillsSchema,
    section_projects: SectionProjectsSchema,
    section_experiments: SectionExperimentsSchema,
    section_experiences: SectionExperiencesSchema,
    section_studies: SectionStudiesSchema,
});

export type AboutMeData = z.infer<typeof AboutMeSchema>;
