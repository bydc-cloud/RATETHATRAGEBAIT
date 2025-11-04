import { z } from 'zod'

export const CreateProjectSchema = z.object({
  title: z.string().min(1).max(200),
  target_url: z.string().url().optional().nullable(),
})

export const CreateCampaignSchema = z.object({
  project_id: z.string().uuid(),
  name: z.string().min(1).max(100),
})

export const RateSchema = z.object({
  stars: z.number().int().min(1).max(5),
  tags: z.array(z.string()).max(10).default([]),
  note: z.string().max(200).default(''),
  campaign: z.string().max(100).nullable().optional(),
  captchaToken: z.string().min(1),
})

export type CreateProjectInput = z.infer<typeof CreateProjectSchema>
export type CreateCampaignInput = z.infer<typeof CreateCampaignSchema>
export type RateInput = z.infer<typeof RateSchema>
