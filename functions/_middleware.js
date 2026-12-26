import { consentLocale, consentResponse } from '../scripts/publisher.mjs';

export async function onRequest(context) {
  const { request } = context;
  const locale = consentLocale(request, request.cf?.country);
  const response = await context.next();
  if (
    !locale ||
    response.status !== 200 ||
    !response.headers.get('content-type')?.includes('text/html')
  )
    return response;
  return consentResponse(await response.clone().text(), response.headers, locale) || response;
}
