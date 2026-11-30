import type { ApiRequest, ApiResponse } from '../_lib/studioBackend.js';
import { handleStudioLogin } from '../_lib/studioBackend.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleStudioLogin(req, res);
}
