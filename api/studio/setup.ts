import type { ApiRequest, ApiResponse } from '../_lib/studioBackend.js';
import { handleStudioSetup } from '../_lib/studioBackend.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleStudioSetup(req, res);
}
