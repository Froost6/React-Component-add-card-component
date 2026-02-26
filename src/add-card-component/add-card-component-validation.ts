import * as z from "zod";

export const productSchema = z.object({
    name: z.string().min(1, "Название обязательно"),
    type: z.literal("product"),
    description_short: z.string().min(1, "Краткое описание обязательно"),
    description_long: z.string().optional().default(""),
    code: z.string().min(1, "Артикул обязателен"),
    unit: z.number().int().positive(),
    category: z.number().int().positive(),
    cashback_type: z.enum(["lcard_cashback", "fixed", "percent"]),
    seo_title: z.string().optional().default(""),
    seo_description: z.string().optional().default(""),
    seo_keywords: z.array(z.string()).default([]),
    global_category_id: z.number().int().positive(),
    marketplace_price: z.number().positive(),
    chatting_percent: z.number().min(0).max(100),
    address: z.string().min(1, "Адрес обязателен"),
    latitude: z.number(),
    longitude: z.number(),
  });