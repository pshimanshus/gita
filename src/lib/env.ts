import { z } from "zod";

/**
 * Environment. Validated once, at import.
 *
 * Everything is optional on purpose: the whole pipeline runs with zero keys
 * using the mock ASR and a stub structurer, so anyone can clone the repo and
 * see it work before signing up for anything.
 */
const Env = z.object({
  SARVAM_API_KEY: z.string().min(1).optional(),
  BHASHINI_API_KEY: z.string().min(1).optional(),
  ANTHROPIC_API_KEY: z.string().min(1).optional(),
  DATABASE_URL: z.string().url().optional(),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export const env = Env.parse(process.env);

export const hasAsr = !!env.SARVAM_API_KEY || !!env.BHASHINI_API_KEY;
export const hasLlm = !!env.ANTHROPIC_API_KEY;
export const hasDb = !!env.DATABASE_URL;
