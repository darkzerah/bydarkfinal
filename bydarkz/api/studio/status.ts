import type { ApiRequest, ApiResponse } from '../_lib/studioBackend';
import { handleStudioStatus } from '../_lib/studioBackend';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleStudioStatus(req, res);
}
