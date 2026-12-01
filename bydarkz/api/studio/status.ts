import type { ApiRequest, ApiResponse } from '../_lib/studioBackend.js';
import { handleStudioStatus } from '../_lib/studioBackend.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleStudioStatus(req, res);
}
