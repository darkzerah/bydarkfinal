-- Schema oficial do banco de dados Supabase para hospedagem na Vercel
-- Execute este script no SQL Editor do seu projeto Supabase

-- 1. Tabela pública do portfólio (leitura pública, escrita segura via API Vercel)
CREATE TABLE IF NOT EXISTS public.portfolio_settings (
  id TEXT PRIMARY KEY DEFAULT 'main',
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.portfolio_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Permitir salvar alterações anon" ON public.portfolio_settings;
DROP POLICY IF EXISTS "Permitir leitura pública" ON public.portfolio_settings;
CREATE POLICY "Permitir leitura pública"
ON public.portfolio_settings
FOR SELECT
USING (true);

-- 2. Tabela privada de credenciais admin (acessada apenas pela API Vercel via SERVICE_ROLE_KEY)
CREATE TABLE IF NOT EXISTS public.studio_auth (
  id TEXT PRIMARY KEY DEFAULT 'primary',
  username TEXT NOT NULL,
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.studio_auth ENABLE ROW LEVEL SECURITY;
