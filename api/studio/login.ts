import type { ApiRequest, ApiResponse } from '../_lib/studioBackend';
import { handleStudioLogin } from '../_lib/studioBackend';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleStudioLogin(req, res);
}
