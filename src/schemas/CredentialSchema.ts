import { z } from 'astro/zod';

const category = ["theoretical", "coding"] as const;

const CredlyBadgeItemSchema = z.object({
    id: z.string(),
    short_name: z.string(),
    name: z.string(),
    image_url: z.url(),
    badge_url: z.url(),
    date: z.string(),
});

const CredlyCredentialSchema = z.object({
    id: z.string(),
    name: z.string(),
    image_url: z.url().optional(),
    organization: z.string(),
    badge_url: z.url().optional(),
    date: z.string(),
    badges: z.array(CredlyBadgeItemSchema).optional(),
});

const CertificationSchema = z.object({
    id: z.string(),
    title: z.string(),
    date: z.string(),
    organization: z.string(),
    url: z.url(),
    category: z.enum(category),
    code: z.string().nullable(),
    display: z.boolean(),
});

export const CredentialSchema = z.object({
    credly_credentials: z.array(CredlyCredentialSchema),
    certifications: z.array(CertificationSchema),
});

export type Category = typeof category[number];
export type Credentials = z.infer<typeof CredentialSchema>;
