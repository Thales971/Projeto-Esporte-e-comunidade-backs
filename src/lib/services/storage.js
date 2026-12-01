import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

// Bucket público do Supabase Storage onde ficam as imagens (eventos, locais e perfis)
export const BUCKET = process.env.SUPABASE_BUCKET || 'imagens';

// Prioridade: chave secreta (service role / sb_secret_) -> chave publishable.
// Com a publishable, o bucket precisa da policy de INSERT descrita no README (somente imagens, até 5 MB).
const chave = process.env.SUPABASE_SERVICE_ROLE_KEY
  || process.env.SUPABASE_SECRET_KEY
  || process.env.SUPABASE_PUBLISHABLE_KEY;

export const supabase = process.env.SUPABASE_URL && chave
  ? createClient(process.env.SUPABASE_URL, chave, { auth: { persistSession: false } })
  : null;

export const storageConfigurado = () => Boolean(supabase);
