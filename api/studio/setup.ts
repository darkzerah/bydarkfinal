import type { ApiRequest, ApiResponse } from '../_lib/studioBackend';
import { handleStudioSetup } from '../_lib/studioBackend';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleStudioSetup(req, res);
}
