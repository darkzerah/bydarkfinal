import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  PortfolioData,
  DEFAULT_PORTFOLIO_DATA,
  TestimonialItem,
  resolveVideoCategory
} from '../data/portfolioData';

// IndexedDB double-safety persistence
const IDB_NAME = 'bydark_db';
const IDB_STORE = 'portfolio';

function openIDB(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !window.indexedDB) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(IDB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'key' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet(key: string): Promise<any> {
  const db = await openIDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result?.value ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet(key: string, value: any): Promise<boolean> {
  const db = await openIDB();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put({ key, value });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

/**
 * Retrieves Supabase configuration from Vite environment variables OR localStorage
 */
export function getSupabaseConfig(): { url: string; anonKey: string; source: 'env' | 'custom' } | null {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

  if (envUrl && envKey && envUrl.startsWith('http') && !envUrl.includes('your-project-id')) {
    return { url: envUrl, anonKey: envKey, source: 'env' };
  }

  try {
    const savedUrl = localStorage.getItem('bydark_supabase_url')?.trim();
    const savedKey = localStorage.getItem('bydark_supabase_anon_key')?.trim();
    if (savedUrl && savedKey && savedUrl.startsWith('http')) {
      return { url: savedUrl, anonKey: savedKey, source: 'custom' };
    }
  } catch {}

  return null;
}

export function saveSupabaseConfig(url: string, anonKey: string): void {
  try {
    localStorage.setItem('bydark_supabase_url', url.trim());
    localStorage.setItem('bydark_supabase_anon_key', anonKey.trim());
    supabaseInstance = null; // Reset client singleton to pick up new credentials
  } catch (err) {
    console.error('Failed to save Supabase config in localStorage:', err);
  }
}

export function clearSupabaseConfig(): void {
  try {
    localStorage.removeItem('bydark_supabase_url');
    localStorage.removeItem('bydark_supabase_anon_key');
    supabaseInstance = null;
  } catch {}
}

// Singleton client instance
let supabaseInstance: SupabaseClient | null = null;
let lastConfigHash = '';

export function getSupabaseClient(): SupabaseClient | null {
  const config = getSupabaseConfig();
  if (!config) return null;

  const currentHash = `${config.url}::${config.anonKey}`;
  if (supabaseInstance && lastConfigHash === currentHash) {
    return supabaseInstance;
  }

  try {
    supabaseInstance = createClient(config.url, config.anonKey, {
      auth: {
        persistSession: false
      }
    });
    lastConfigHash = currentHash;
    return supabaseInstance;
  } catch (err) {
    console.error('[PortfolioService] Erro ao instanciar cliente Supabase:', err);
    supabaseInstance = null;
    return null;
  }
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

/**
 * Tests connection to a Supabase project and verifies table existence
 */
export async function testSupabaseConnection(customUrl?: string, customKey?: string): Promise<{
  success: boolean;
  message: string;
  tableReady?: boolean;
}> {
  const url = customUrl?.trim() || getSupabaseConfig()?.url;
  const key = customKey?.trim() || getSupabaseConfig()?.anonKey;

  if (!url || !key || !url.startsWith('http')) {
    return {
      success: false,
      message: 'Por favor, insira uma URL válida do projeto Supabase (iniciando com https://) e a Chave Anon.'
    };
  }

  try {
    const client = createClient(url, key, { auth: { persistSession: false } });
    
    // Try to query the portfolio_settings table
    const { error } = await client
      .from('portfolio_settings')
      .select('id, updated_at')
      .limit(1);

    if (error) {
      if (error.code === '42P01' || error.message.toLowerCase().includes('relation') || error.message.toLowerCase().includes('does not exist')) {
        return {
          success: true,
          tableReady: false,
          message: '✓ Conexão com o Supabase estabelecida com sucesso! Nota: A tabela "portfolio_settings" ainda não foi criada. Copie e execute o script SQL abaixo no SQL Editor do Supabase.'
        };
      }
      return {
        success: false,
        message: `Erro do Supabase: ${error.message} (Código: ${error.code})`
      };
    }

    return {
      success: true,
      tableReady: true,
      message: '✓ Conexão bem-sucedida! Tabela "portfolio_settings" encontrada e pronta para sincronização permanente em nuvem.'
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Falha na requisição: ${err?.message || 'Não foi possível conectar ao servidor Supabase.'}`
    };
  }
}

/**
 * Validates that an object conforms to the expected PortfolioData structure
 */
export function validatePortfolioData(obj: any): obj is PortfolioData {
  if (!obj || typeof obj !== 'object') return false;
  if (!obj.profile || typeof obj.profile !== 'object') return false;
  if (!Array.isArray(obj.videos)) return false;
  if (!Array.isArray(obj.skills)) return false;
  if (!Array.isArray(obj.domains)) return false;
  if (!Array.isArray(obj.stats)) return false;
  if (!obj.contacts || typeof obj.contacts !== 'object') return false;
  return true;
}

/**
 * Normalizes portfolio data, guaranteeing that missing fields are gracefully filled
 * with factory defaults rather than corrupting or crashing the app.
 */
export function normalizePortfolioData(obj: any): PortfolioData {
  if (!obj || typeof obj !== 'object') return { ...DEFAULT_PORTFOLIO_DATA };

  return {
    profile: {
      ...DEFAULT_PORTFOLIO_DATA.profile,
      ...(obj.profile || {})
    },
    videos: (Array.isArray(obj.videos) && obj.videos.length > 0
      ? obj.videos
      : DEFAULT_PORTFOLIO_DATA.videos
    ).map((video: any) => {
      const category = resolveVideoCategory(video || {});
      return {
        ...video,
        category,
        aspectRatio: category === 'short' ? '9:16' : '16:9'
      };
    }),
    skills: Array.isArray(obj.skills) && obj.skills.length > 0 
      ? obj.skills 
      : DEFAULT_PORTFOLIO_DATA.skills,
    domains: Array.isArray(obj.domains) && obj.domains.length > 0 
      ? obj.domains 
      : DEFAULT_PORTFOLIO_DATA.domains,
    stats: Array.isArray(obj.stats) && obj.stats.length > 0 
      ? obj.stats 
      : DEFAULT_PORTFOLIO_DATA.stats,
    contacts: (() => {
      const merged = {
        ...DEFAULT_PORTFOLIO_DATA.contacts,
        ...(obj.contacts || {})
      };
      if (merged.youtube === 'https://www.youtube.com/@by_darkz') {
        merged.youtube = DEFAULT_PORTFOLIO_DATA.contacts.youtube;
      }
      if (merged.instagram === 'https://instagram.com/by.darkz/' || merged.instagram === 'https://www.instagram.com/by.darkz/') {
        merged.instagram = DEFAULT_PORTFOLIO_DATA.contacts.instagram;
      }
      return merged;
    })(),
    testimonials: Array.isArray(obj.testimonials)
      ? obj.testimonials
      : DEFAULT_PORTFOLIO_DATA.testimonials
  };
}

/**
 * Loads portfolio data with an absolute persistence guarantee:
 * 1. Checks local browser storage (localStorage + IndexedDB). If user has saved data, it is NEVER overwritten by static defaults!
 * 2. If Supabase is active, synchronizes with the remote cloud database based on updated_at.
 * 3. Falls back to static files ONLY if there is zero local user data and no cloud data.
 */
export async function loadPortfolioData(): Promise<{
  data: PortfolioData;
  source: 'supabase' | 'server' | 'cache' | 'default';
}> {
  // 1. Read existing local storage & IndexedDB data
  let localData: PortfolioData | null = null;
  let localUpdatedAt = 0;
  let localUnsynced = false;

  try {
    const cached = localStorage.getItem('bydark_portfolio_data');
    const updatedStr = localStorage.getItem('bydark_portfolio_updated_at');
    localUnsynced = localStorage.getItem('bydark_local_unsynced') === 'true';

    if (cached) {
      const parsed = JSON.parse(cached);
      if (validatePortfolioData(parsed)) {
        localData = normalizePortfolioData(parsed);
        localUpdatedAt = updatedStr ? parseInt(updatedStr, 10) : 1;
      }
    }
  } catch (err) {
    console.warn('[PortfolioService] Erro ao ler localStorage:', err);
  }

  // Backup check in IndexedDB if localStorage was somehow cleared
  if (!localData) {
    try {
      const idbData = await idbGet('portfolio_data');
      if (idbData && validatePortfolioData(idbData)) {
        localData = normalizePortfolioData(idbData);
        const idbUpdated = await idbGet('portfolio_updated_at');
        localUpdatedAt = typeof idbUpdated === 'number' ? idbUpdated : 1;
        try {
          localStorage.setItem('bydark_portfolio_data', JSON.stringify(localData));
          localStorage.setItem('bydark_portfolio_updated_at', localUpdatedAt.toString());
          localStorage.setItem('bydark_user_customized', 'true');
        } catch {}
      }
    } catch (err) {
      console.warn('[PortfolioService] Erro ao ler IndexedDB:', err);
    }
  }

  const supabase = getSupabaseClient();

  // 2. If frontend Supabase Cloud is configured, read latest snapshot
  if (supabase && isSupabaseConfigured()) {
    try {
      const { data: record, error } = await supabase
        .from('portfolio_settings')
        .select('data, updated_at')
        .eq('id', 'main')
        .maybeSingle();

      if (!error && record?.data && validatePortfolioData(record.data)) {
        const remoteData = normalizePortfolioData(record.data);
        const remoteUpdatedAt = record.updated_at ? new Date(record.updated_at).getTime() : 0;

        if (!localData || !localUnsynced || remoteUpdatedAt >= localUpdatedAt) {
          try {
            localStorage.setItem('bydark_portfolio_data', JSON.stringify(remoteData));
            localStorage.setItem('bydark_portfolio_updated_at', (remoteUpdatedAt || Date.now()).toString());
            localStorage.setItem('bydark_user_customized', 'true');
            localStorage.removeItem('bydark_local_unsynced');
            idbSet('portfolio_data', remoteData);
            idbSet('portfolio_updated_at', remoteUpdatedAt || Date.now());
          } catch {}

          return { data: remoteData, source: 'supabase' };
        }
      }
    } catch (err) {
      console.warn('[PortfolioService] Supabase indisponível ou offline:', err);
    }
  }

  // 3. Query Vercel Serverless / Express API (authoritative when backed by Supabase)
  try {
    const res = await fetch('/api/portfolio', { cache: 'no-cache' });
    if (res.ok) {
      const json = await res.json();
      if (json?.data && validatePortfolioData(json.data)) {
        const serverData = normalizePortfolioData(json.data);
        const serverUpdatedAt = typeof json.updatedAt === 'number' ? json.updatedAt : Date.now();
        const isSupabaseBacked = json.storage === 'supabase';

        if (
          !localData ||
          (isSupabaseBacked && (!localUnsynced || serverUpdatedAt >= localUpdatedAt))
        ) {
          try {
            localStorage.setItem('bydark_portfolio_data', JSON.stringify(serverData));
            localStorage.setItem('bydark_portfolio_updated_at', serverUpdatedAt.toString());
            if (isSupabaseBacked) {
              localStorage.setItem('bydark_user_customized', 'true');
              localStorage.removeItem('bydark_local_unsynced');
            }
            idbSet('portfolio_data', serverData);
            idbSet('portfolio_updated_at', serverUpdatedAt);
          } catch {}
          return { data: serverData, source: isSupabaseBacked ? 'supabase' : 'server' };
        }
      }
    }
  } catch {}

  // 4. Preserve local user data when offline or in preview without remote DB changes
  if (localData) {
    return { data: localData, source: 'cache' };
  }

  // 5. Static JSON fallback (first time load only)
  try {
    const res = await fetch('/portfolio-data.json', { cache: 'no-cache' });
    if (res.ok) {
      const json = await res.json();
      if (validatePortfolioData(json)) {
        const normalized = normalizePortfolioData(json);
        try {
          localStorage.setItem('bydark_portfolio_data', JSON.stringify(normalized));
          localStorage.setItem('bydark_portfolio_updated_at', '1');
          idbSet('portfolio_data', normalized);
        } catch {}
        return { data: normalized, source: 'server' };
      }
    }
  } catch {}

  // 6. Absolute fallback: hardcoded defaults
  return { data: DEFAULT_PORTFOLIO_DATA, source: 'default' };
}

/**
 * Persists portfolio data permanently across all layers:
 * 1. Immediate synchronous localStorage write with fresh timestamp
 * 2. Asynchronous IndexedDB backup write
 * 3. Server API write (Vercel Serverless -> Supabase SERVICE_ROLE_KEY or local Express JSON)
 * 4. Optional direct Supabase fallback if configured only in browser preview
 */
export async function persistPortfolioData(
  newData: PortfolioData,
  authToken?: string | null
): Promise<{
  success: boolean;
  message: string;
  source: 'supabase' | 'server' | 'cache';
}> {
  if (!validatePortfolioData(newData)) {
    throw new Error('A estrutura dos dados fornecidos é inválida ou está corrompida.');
  }

  const cleanData = normalizePortfolioData(newData);
  const now = Date.now();

  // 1. Save immediately to localStorage with timestamp and user customized flag
  try {
    localStorage.setItem('bydark_portfolio_data', JSON.stringify(cleanData));
    localStorage.setItem('bydark_portfolio_updated_at', now.toString());
    localStorage.setItem('bydark_user_customized', 'true');
  } catch (err) {
    console.error('[PortfolioService] Erro ao gravar no localStorage:', err);
  }

  // 2. Backup to IndexedDB
  try {
    await idbSet('portfolio_data', cleanData);
    await idbSet('portfolio_updated_at', now);
  } catch (err) {
    console.warn('[PortfolioService] Erro ao gravar no IndexedDB:', err);
  }

  // 3. Persist via authenticated Server API (Vercel Serverless / Express)
  let serverSuccess = false;
  let serverPersistedToDb = false;
  let serverAuthExpired = false;
  let serverErrorMsg = '';

  if (authToken) {
    try {
      const res = await fetch('/api/portfolio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ data: cleanData })
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        serverSuccess = true;
        serverPersistedToDb = Boolean(json?.persistedToDb);
        if (typeof json?.updatedAt === 'number') {
          try {
            localStorage.setItem('bydark_portfolio_updated_at', json.updatedAt.toString());
            await idbSet('portfolio_updated_at', json.updatedAt);
          } catch {}
        }
      } else if (res.status === 401) {
        serverAuthExpired = true;
      } else if (json?.error) {
        serverErrorMsg = json.error;
      }
    } catch {}
  }

  if (serverPersistedToDb) {
    try {
      localStorage.removeItem('bydark_local_unsynced');
    } catch {}
    return {
      success: true,
      message: '✓ Alterações salvas permanentemente no Supabase Cloud! Elas estão sincronizadas na nuvem para todos os visitantes.',
      source: 'supabase'
    };
  }

  // 4. Optional browser Supabase fallback (only if server didn't write to Supabase)
  const supabase = getSupabaseClient();
  let supabaseSuccess = false;
  let supabaseErrorMsg = '';

  if (supabase && isSupabaseConfigured()) {
    try {
      const { error } = await supabase
        .from('portfolio_settings')
        .upsert(
          {
            id: 'main',
            data: cleanData,
            updated_at: new Date(now).toISOString()
          },
          { onConflict: 'id' }
        );

      if (error) {
        supabaseErrorMsg = error.message;
      } else {
        supabaseSuccess = true;
      }
    } catch (err: any) {
      supabaseErrorMsg = err?.message || 'Erro de conexão com o Supabase';
    }
  }

  if (supabaseSuccess) {
    try {
      localStorage.removeItem('bydark_local_unsynced');
    } catch {}
    return {
      success: true,
      message: '✓ Alterações salvas permanentemente no Supabase Cloud! Elas estão gravadas na nuvem e no navegador.',
      source: 'supabase'
    };
  }

  if (serverAuthExpired) {
    try {
      localStorage.setItem('bydark_local_unsynced', 'true');
    } catch {}
    return {
      success: false,
      message: 'Sua sessão expirou no servidor. Faça login novamente para salvar na nuvem.',
      source: 'cache'
    };
  }

  if (serverSuccess) {
    try {
      localStorage.removeItem('bydark_local_unsynced');
    } catch {}
    return {
      success: true,
      message: '✓ Alterações salvas com sucesso no servidor e no navegador! Elas permanecerão ativas ao recarregar a página.',
      source: 'server'
    };
  }

  try {
    localStorage.setItem('bydark_local_unsynced', 'true');
  } catch {}

  if (serverErrorMsg) {
    return {
      success: false,
      message: `${serverErrorMsg} (As alterações ficaram salvas apenas neste navegador.)`,
      source: 'cache'
    };
  }

  if (isSupabaseConfigured() && supabaseErrorMsg) {
    return {
      success: true,
      message: `✓ Alterações gravadas localmente no navegador! (Aviso Supabase: ${supabaseErrorMsg})`,
      source: 'cache'
    };
  }

  return {
    success: true,
    message: '✓ Alterações salvas permanentemente no seu navegador! Ficarão guardadas mesmo que você recarregue ou feche a página.',
    source: 'cache'
  };
}

/**
 * Resets portfolio data to factory defaults across all storage layers
 */
export async function resetPortfolioDataToDefault(
  authToken?: string | null
): Promise<PortfolioData> {
  const now = Date.now();
  try {
    localStorage.removeItem('bydark_portfolio_data');
    localStorage.removeItem('bydark_portfolio_updated_at');
    localStorage.removeItem('bydark_user_customized');
    localStorage.removeItem('bydark_local_unsynced');
  } catch {}

  try {
    await idbSet('portfolio_data', DEFAULT_PORTFOLIO_DATA);
    await idbSet('portfolio_updated_at', now);
  } catch {}

  let serverPersistedToDb = false;
  if (authToken) {
    try {
      const res = await fetch('/api/portfolio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ data: DEFAULT_PORTFOLIO_DATA })
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json?.persistedToDb) {
        serverPersistedToDb = true;
      }
    } catch {}
  }

  if (!serverPersistedToDb) {
    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase
          .from('portfolio_settings')
          .upsert({
            id: 'main',
            data: DEFAULT_PORTFOLIO_DATA,
            updated_at: new Date(now).toISOString()
          });
      } catch {}
    }
  }

  return DEFAULT_PORTFOLIO_DATA;
}

/**
 * Submits a new visitor testimonial strictly with status 'pending' across
 * localStorage, IndexedDB, Vercel/Express API -> Supabase Cloud.
 */
export async function submitPublicTestimonial(
  currentData: PortfolioData,
  input: {
    name: string;
    role: string;
    projectType: string;
    rating: number;
    comment: string;
  }
): Promise<{
  updatedData: PortfolioData;
  testimonial: TestimonialItem;
}> {
  const clampedRating = Math.min(5, Math.max(1, Math.round(Number(input.rating) || 5)));
  const newTestimonial: TestimonialItem = {
    id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: input.name.trim(),
    role: input.role.trim(),
    projectType: input.projectType.trim(),
    rating: clampedRating,
    comment: input.comment.trim(),
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  const nextData = normalizePortfolioData({
    ...currentData,
    testimonials: [newTestimonial, ...(currentData.testimonials || [])]
  });
  const now = Date.now();

  try {
    localStorage.setItem('bydark_portfolio_data', JSON.stringify(nextData));
    localStorage.setItem('bydark_portfolio_updated_at', now.toString());
    localStorage.setItem('bydark_user_customized', 'true');
  } catch (err) {
    console.warn('[PortfolioService] Erro ao salvar depoimento no localStorage:', err);
  }

  try {
    await idbSet('portfolio_data', nextData);
    await idbSet('portfolio_updated_at', now);
  } catch (err) {
    console.warn('[PortfolioService] Erro ao salvar depoimento no IndexedDB:', err);
  }

  let persistedViaApi = false;
  try {
    const res = await fetch('/api/testimonials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTestimonial)
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json?.persistedToDb) {
      persistedViaApi = true;
    }
  } catch {}

  if (!persistedViaApi) {
    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase
          .from('portfolio_settings')
          .upsert(
            {
              id: 'main',
              data: nextData,
              updated_at: new Date(now).toISOString()
            },
            { onConflict: 'id' }
          );
      } catch (err) {
        console.warn('[PortfolioService] Erro ao sincronizar depoimento com Supabase:', err);
      }
    }
  }

  return { updatedData: nextData, testimonial: newTestimonial };
}
