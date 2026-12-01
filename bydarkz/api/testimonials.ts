import type { ApiRequest, ApiResponse } from './_lib/studioBackend.js';
import { handleTestimonials } from './_lib/studioBackend.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleTestimonials(req, res);
}
