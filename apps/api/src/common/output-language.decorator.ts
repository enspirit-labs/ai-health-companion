import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { OUTPUT_LANGUAGE_HEADER, parseOutputLanguage, type OutputLanguage } from '@aidoctor/shared';

/**
 * The language the AI should write in for this request, from the
 * header the web app sends with the user's display language. Missing or
 * unknown values are English, so older clients behave exactly as before.
 */
export const RequestOutputLanguage = createParamDecorator((_data: unknown, ctx: ExecutionContext): OutputLanguage => {
  const request = ctx.switchToHttp().getRequest<{ headers: Record<string, string | string[] | undefined> }>();
  return parseOutputLanguage(request.headers[OUTPUT_LANGUAGE_HEADER]);
});
