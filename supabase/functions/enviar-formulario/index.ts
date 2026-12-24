import { handler } from './handler.ts'

Deno.serve((req) =>
  handler(req, {
    secreto: Deno.env.get('TURNSTILE_SECRET_KEY'),
    url: Deno.env.get('SUPABASE_URL')!,
    clave: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  }),
)
