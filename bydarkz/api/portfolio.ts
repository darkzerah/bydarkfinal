import type { ApiRequest, ApiResponse } from './_lib/studioBackend.js';
import { handlePortfolio } from './_lib/studioBackend.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handlePortfolio(req, res);
}
