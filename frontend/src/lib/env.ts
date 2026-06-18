import { z } from "zod"

const envSchema = z.object({
  VITE_API_URL: z.string().default("/api"),
})

const parsed = envSchema.safeParse(import.meta.env)

if (!parsed.success) {
  throw new Error(`Variáveis de ambiente inválidas: ${parsed.error.message}`)
}

export const env = parsed.data
