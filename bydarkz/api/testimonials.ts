import type { ApiRequest, ApiResponse } from './_lib/studioBackend';
import { handleTestimonials } from './_lib/studioBackend';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleTestimonials(req, res);
}
