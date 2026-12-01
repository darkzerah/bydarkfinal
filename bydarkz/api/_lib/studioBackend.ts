import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { DEFAULT_PORTFOLIO_DATA } from '../../src/data/portfolioData.js';

export interface ApiRequest {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => unknown;
  setHeader?: (name: string, value: string | string[]) => unknown;
}

interface StoredAdminAuth {
  username: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

declare global {
  var __bydarkSessionSecret: string | undefined;
}

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const ROOT_DIR = process.cwd();
const DATA_FILE = path.join(ROOT_DIR, 'portfolio-data.json');
const PUBLIC_DATA_FILE = path.join(ROOT_DIR, 'public', 'portfolio-data.json');
const ADMIN_AUTH_FILE = path.join(ROOT_DIR, '.admin-auth.json');

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret) return envSecret;

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (serviceKey) {
    return crypto
      .createHmac('sha256', serviceKey)
      .update('bydark-studio-session-v1')
      .digest('hex');
  }

  const adminPass = process.env.ADMIN_PASSWORD;
  if (adminPass && adminPass.trim().length > 0) {
    const adminUser = process.env.ADMIN_USERNAME?.trim() || 'admin';
    return crypto
      .createHmac('sha256', `${adminUser}:${adminPass}`)
      .update('bydark-studio-session-v1')
      .digest('hex');
  }

  if (!globalThis.__bydarkSessionSecret) {
    globalThis.__bydarkSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalThis.__bydarkSessionSecret;
}

function setNoStoreHeaders(res: ApiResponse): void {
  res.setHeader?.('Cache-Control', 'no-store, no-cache, must-revalidate');
}

function isServerlessReadOnly(): boolean {
  return Boolean(process.env.VERCEL || process.env.VERCEL_ENV || process.env.AWS_LAMBDA_FUNCTION_NAME);
}

function getSupabaseServerConfig(): {
  url: string;
  serviceRoleKey: string;
  anonKey: string;
} | null {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const anonKey = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();

  if (!url || !url.startsWith('http') || url.includes('your-project-id')) {
    return null;
  }
  if (!serviceRoleKey && !anonKey) {
    return null;
  }
  return { url, serviceRoleKey, anonKey };
}

function getSupabaseDataClient(): SupabaseClient | null {
  const cfg = getSupabaseServerConfig();
  if (!cfg) return null;
  const key = cfg.serviceRoleKey || cfg.anonKey;
  if (!key) return null;
  return createClient(cfg.url, key, { auth: { persistSession: false } });
}

function getSupabaseAdminAuthClient(): SupabaseClient | null {
  const cfg = getSupabaseServerConfig();
  if (!cfg || !cfg.serviceRoleKey) return null;
  return createClient(cfg.url, cfg.serviceRoleKey, { auth: { persistSession: false } });
}

function parseJsonBody(req: ApiRequest): Record<string, any> {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }
  if (typeof req.body === 'object') {
    return req.body as Record<string, any>;
  }
  return {};
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function safeStringEqual(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256Buffer(a), sha256Buffer(b));
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex');
  return { salt: usedSalt, hash: derived };
}

function verifyScryptPassword(password: string, salt: string, expectedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function getEnvAdminCredentials(): { username: string; password: string } | null {
  const envUser = process.env.ADMIN_USERNAME?.trim();
  const envPass = process.env.ADMIN_PASSWORD;
  if (envUser && envPass && envPass.trim().length > 0) {
    return { username: envUser, password: envPass };
  }
  return null;
}

function getLocalClaimedAdminAuth(): StoredAdminAuth | null {
  if (!fs.existsSync(ADMIN_AUTH_FILE)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(ADMIN_AUTH_FILE, 'utf-8'));
    if (
      parsed &&
      typeof parsed.username === 'string' &&
      typeof parsed.salt === 'string' &&
      typeof parsed.passwordHash === 'string'
    ) {
      return parsed as StoredAdminAuth;
    }
  } catch {
    // Ignore malformed auth file
  }
  return null;
}

async function getDbClaimedAdminAuth(): Promise<StoredAdminAuth | null> {
  const client = getSupabaseAdminAuthClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('studio_auth')
      .select('username, salt, password_hash, created_at')
      .eq('id', 'primary')
      .maybeSingle();

    if (error || !data) return null;
    if (
      typeof data.username === 'string' &&
      typeof data.salt === 'string' &&
      typeof data.password_hash === 'string'
    ) {
      return {
        username: data.username,
        salt: data.salt,
        passwordHash: data.password_hash,
        createdAt: data.created_at || new Date().toISOString()
      };
    }
  } catch {
    // Ignore DB lookup errors here
  }
  return null;
}

async function isAdminConfigured(): Promise<boolean> {
  if (getEnvAdminCredentials()) return true;
  if (await getDbClaimedAdminAuth()) return true;
  if (!isServerlessReadOnly() && getLocalClaimedAdminAuth()) return true;
  return false;
}

function issueSessionToken(username: string): string {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({
      sub: username,
      iat: now,
      exp: now + TOKEN_TTL_MS
    }),
    'utf8'
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function verifySessionToken(token: string): { sub: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, signatureB64] = parts;
  if (!payloadB64 || !signatureB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(signatureB64, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (
      decoded &&
      typeof decoded.sub === 'string' &&
      typeof decoded.exp === 'number' &&
      Date.now() < decoded.exp
    ) {
      return { sub: decoded.sub };
    }
  } catch {
    return null;
  }
  return null;
}

function extractBearerToken(req: ApiRequest): string | null {
  const raw = req.headers.authorization || req.headers.Authorization;
  const header = Array.isArray(raw) ? raw[0] : raw;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

function isValidPortfolioPayload(data: any): boolean {
  if (!data || typeof data !== 'object') return false;
  if (!data.profile || typeof data.profile !== 'object') return false;
  if (!Array.isArray(data.videos)) return false;
  if (!Array.isArray(data.skills)) return false;
  if (!Array.isArray(data.domains)) return false;
  if (!Array.isArray(data.stats)) return false;
  if (!data.contacts || typeof data.contacts !== 'object') return false;
  return true;
}

function getLocalStoredPortfolioData(): any {
  for (const filePath of [DATA_FILE, PUBLIC_DATA_FILE]) {
    if (fs.existsSync(filePath)) {
      try {
        return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      } catch (e) {
        console.error('Error reading local portfolio file:', e);
      }
    }
  }
  return DEFAULT_PORTFOLIO_DATA;
}

function saveLocalStoredPortfolioData(data: any): void {
  if (isServerlessReadOnly()) return;
  const jsonStr = JSON.stringify(data, null, 2);
  fs.writeFileSync(DATA_FILE, jsonStr, 'utf-8');
  if (fs.existsSync(path.join(ROOT_DIR, 'public'))) {
    fs.writeFileSync(PUBLIC_DATA_FILE, jsonStr, 'utf-8');
  }
  if (fs.existsSync(path.join(ROOT_DIR, 'dist'))) {
    fs.writeFileSync(path.join(ROOT_DIR, 'dist', 'portfolio-data.json'), jsonStr, 'utf-8');
  }
}

async function loadStoredPortfolioData(): Promise<{
  data: any;
  updatedAt: number;
  storage: 'supabase' | 'local' | 'default';
}> {
  const client = getSupabaseDataClient();
  if (client) {
    try {
      const { data: record, error } = await client
        .from('portfolio_settings')
        .select('data, updated_at')
        .eq('id', 'main')
        .maybeSingle();

      if (!error && record?.data && isValidPortfolioPayload(record.data)) {
        const updatedAt = record.updated_at ? new Date(record.updated_at).getTime() : Date.now();
        return { data: record.data, updatedAt, storage: 'supabase' };
      }
    } catch (err) {
      console.error('Error reading portfolio from Supabase:', err);
    }
  }

  const hasLocalFile =
    !isServerlessReadOnly() && (fs.existsSync(DATA_FILE) || fs.existsSync(PUBLIC_DATA_FILE));
  return {
    data: getLocalStoredPortfolioData(),
    updatedAt: 1,
    storage: hasLocalFile ? 'local' : 'default'
  };
}

async function persistStoredPortfolioData(
  data: any
): Promise<{ persistedToDb: boolean; updatedAt: number }> {
  let persistedToDb = false;
  const updatedAt = Date.now();
  const client = getSupabaseAdminAuthClient() || getSupabaseDataClient();

  if (client) {
    const { error } = await client
      .from('portfolio_settings')
      .upsert(
        {
          id: 'main',
          data,
          updated_at: new Date(updatedAt).toISOString()
        },
        { onConflict: 'id' }
      );

    if (error) {
      throw new Error(`Erro ao gravar no Supabase: ${error.message}`);
    }
    persistedToDb = true;
  }

  if (!isServerlessReadOnly()) {
    saveLocalStoredPortfolioData(data);
  } else if (!persistedToDb) {
    throw new Error(
      'Banco de dados não configurado na Vercel. Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.'
    );
  }

  return { persistedToDb, updatedAt };
}

export async function handlePortfolio(req: ApiRequest, res: ApiResponse) {
  setNoStoreHeaders(res);
  const method = (req.method || 'GET').toUpperCase();

  if (method === 'GET') {
    const loaded = await loadStoredPortfolioData();
    return res.status(200).json(loaded);
  }

  if (method === 'POST') {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    if (!session) {
      return res.status(401).json({ error: 'Sessão inválida ou expirada.' });
    }

    const body = parseJsonBody(req);
    const { data } = body;
    if (!isValidPortfolioPayload(data)) {
      return res.status(400).json({ error: 'Estrutura de dados inválida.' });
    }

    try {
      const result = await persistStoredPortfolioData(data);
      return res.status(200).json({
        success: true,
        persistedToDb: result.persistedToDb,
        updatedAt: result.updatedAt,
        message: result.persistedToDb
          ? 'Dados gravados permanentemente no Supabase!'
          : 'Dados gravados permanentemente!'
      });
    } catch (error: any) {
      console.error('Failed to save portfolio data:', error);
      return res.status(500).json({
        error: error?.message || 'Erro ao gravar dados no servidor'
      });
    }
  }

  res.setHeader?.('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Método não permitido.' });
}

export async function handleTestimonials(req: ApiRequest, res: ApiResponse) {
  setNoStoreHeaders(res);
  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'POST') {
    res.setHeader?.('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const body = parseJsonBody(req);
  const { id, name, role, projectType, rating, comment, createdAt } = body;

  if (
    typeof name !== 'string' ||
    typeof role !== 'string' ||
    typeof projectType !== 'string' ||
    typeof comment !== 'string'
  ) {
    return res.status(400).json({ error: 'Campos obrigatórios inválidos' });
  }

  const cleanName = name.trim().slice(0, 80);
  const cleanRole = role.trim().slice(0, 100);
  const cleanProjectType = projectType.trim().slice(0, 80);
  const cleanComment = comment.trim().slice(0, 800);
  const numRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));

  if (!cleanName || !cleanRole || !cleanProjectType || !cleanComment) {
    return res.status(400).json({ error: 'Preencha todos os campos obrigatórios' });
  }

  try {
    const stored = await loadStoredPortfolioData();
    const baseData = isValidPortfolioPayload(stored.data)
      ? stored.data
      : { ...DEFAULT_PORTFOLIO_DATA };

    const newTestimonial = {
      id: typeof id === 'string' && id.trim() ? id.trim().slice(0, 64) : `rev-${Date.now()}`,
      name: cleanName,
      role: cleanRole,
      projectType: cleanProjectType,
      rating: numRating,
      comment: cleanComment,
      status: 'pending' as const,
      createdAt:
        typeof createdAt === 'string' && !Number.isNaN(Date.parse(createdAt))
          ? createdAt
          : new Date().toISOString()
    };

    const existingList = Array.isArray(baseData.testimonials) ? baseData.testimonials : [];
    const deduped = existingList.filter((item: any) => item?.id !== newTestimonial.id);
    const nextData = {
      ...baseData,
      testimonials: [newTestimonial, ...deduped]
    };

    const result = await persistStoredPortfolioData(nextData);
    return res.status(201).json({
      success: true,
      persistedToDb: result.persistedToDb,
      testimonial: newTestimonial
    });
  } catch (error: any) {
    console.error('Failed to save public testimonial:', error);
    return res.status(500).json({
      error: error?.message || 'Erro ao salvar avaliação'
    });
  }
}

export async function handleStudioStatus(req: ApiRequest, res: ApiResponse) {
  setNoStoreHeaders(res);
  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'GET') {
    res.setHeader?.('Allow', 'GET');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const configured = await isAdminConfigured();
  const cloudConfigured = Boolean(getSupabaseAdminAuthClient() || getSupabaseDataClient());
  return res.status(200).json({ configured, cloudConfigured });
}

export async function handleStudioSetup(req: ApiRequest, res: ApiResponse) {
  setNoStoreHeaders(res);
  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'POST') {
    res.setHeader?.('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  if (await isAdminConfigured()) {
    return res.status(403).json({ error: 'Acesso já configurado no servidor.' });
  }

  const body = parseJsonBody(req);
  const { username, password } = body;
  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Usuário e senha são obrigatórios.' });
  }

  const cleanUser = username.trim().slice(0, 64);
  if (cleanUser.length < 3 || password.length < 6) {
    return res
      .status(400)
      .json({ error: 'Informe um usuário (mín. 3 caracteres) e senha (mín. 6 caracteres).' });
  }

  const { salt, hash } = hashPassword(password);
  const createdAt = new Date().toISOString();
  const dbAdminClient = getSupabaseAdminAuthClient();

  if (dbAdminClient) {
    const { error } = await dbAdminClient.from('studio_auth').insert({
      id: 'primary',
      username: cleanUser,
      salt,
      password_hash: hash,
      created_at: createdAt
    });

    if (error) {
      if (error.code === '23505') {
        return res.status(403).json({ error: 'Acesso já configurado no banco.' });
      }
      console.error('Supabase studio_auth setup error:', error);
      return res.status(500).json({
        error:
          'Não foi possível salvar o login no Supabase. Execute o script SQL atualizado (tabela studio_auth) na aba Nuvem & Vercel.'
      });
    }

    const token = issueSessionToken(cleanUser);
    return res.status(201).json({ token, username: cleanUser });
  }

  if (isServerlessReadOnly()) {
    return res.status(503).json({
      error:
        'Configure SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY nas variáveis de ambiente da Vercel para salvar o login no banco.'
    });
  }

  const record: StoredAdminAuth = {
    username: cleanUser,
    salt,
    passwordHash: hash,
    createdAt
  };

  try {
    fs.writeFileSync(ADMIN_AUTH_FILE, JSON.stringify(record, null, 2), {
      encoding: 'utf-8',
      flag: 'wx'
    });
  } catch (err: any) {
    if (err?.code === 'EEXIST') {
      return res.status(403).json({ error: 'Acesso já configurado no servidor.' });
    }
    console.error('Failed to initialize local auth record:', err);
    return res.status(500).json({ error: 'Erro ao configurar acesso no servidor.' });
  }

  const token = issueSessionToken(cleanUser);
  return res.status(201).json({ token, username: cleanUser });
}

export async function handleStudioLogin(req: ApiRequest, res: ApiResponse) {
  setNoStoreHeaders(res);
  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'POST') {
    res.setHeader?.('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const body = parseJsonBody(req);
  const { username, password } = body;
  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Usuário e senha são obrigatórios.' });
  }

  const cleanUser = username.trim();
  const envCreds = getEnvAdminCredentials();

  if (envCreds) {
    const validUser = safeStringEqual(cleanUser, envCreds.username);
    const validPass = safeStringEqual(password, envCreds.password);
    if (!validUser || !validPass) {
      return res.status(401).json({ error: 'Usuário ou senha incorretos.' });
    }
    return res.status(200).json({
      token: issueSessionToken(envCreds.username),
      username: envCreds.username
    });
  }

  const claimed = (await getDbClaimedAdminAuth()) || (!isServerlessReadOnly() ? getLocalClaimedAdminAuth() : null);
  if (!claimed) {
    return res.status(412).json({ error: 'Credenciais ainda não configuradas.' });
  }

  const validUser = safeStringEqual(cleanUser, claimed.username);
  const validPass = verifyScryptPassword(password, claimed.salt, claimed.passwordHash);
  if (!validUser || !validPass) {
    return res.status(401).json({ error: 'Usuário ou senha incorretos.' });
  }

  return res.status(200).json({
    token: issueSessionToken(claimed.username),
    username: claimed.username
  });
}
