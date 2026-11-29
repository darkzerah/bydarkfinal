import type { ApiRequest, ApiResponse } from './_lib/studioBackend';
import { handlePortfolio } from './_lib/studioBackend';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handlePortfolio(req, res);
}
