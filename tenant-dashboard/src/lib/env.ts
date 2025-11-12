import { z } from "zod";

const envSchema = z.object({
  MEDUSA_BACKEND_URL: z.string().url("MEDUSA_BACKEND_URL must be a valid URL"),
  NEXT_PUBLIC_MEDUSA_BACKEND_URL: z
    .string()
    .url()
    .optional()
    .default("http://localhost:9000"),
  NEXT_PUBLIC_APP_URL: z
    .string()
    .url()
    .optional()
    .default("http://localhost:3000"),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
});

export const env = envSchema.parse(process.env);
