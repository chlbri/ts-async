import { createAsync } from '@bemedev/async';

export class NotFoundError extends Error {}

export class UnauthorizedError extends Error {}

export const invoke = async (id: string) => {
  if (id === 'missing') throw new NotFoundError('missing user');
  if (id === 'forbidden') throw new UnauthorizedError('forbidden user');
  if (id === 'unknown') throw new Error('unexpected failure');
  if (id === 'boom') throw new Error('boom failure');

  return `user:${id}`;
};

export const rejections = {
  isNotFound: () => 'not-found',
  isUnauthorized: () => 'unauthorized',
};

export const request = createAsync(invoke, {
  isNotFound: (error: unknown): error is NotFoundError =>
    error instanceof NotFoundError,
  isUnauthorized: (error: unknown): error is UnauthorizedError =>
    error instanceof UnauthorizedError,
});

export const provided = request.provideRejections(rejections);
export const alias = request.provide(rejections);

export const build = <
  const Checks extends Record<string, (value: unknown) => value is unknown>,
>(
  fn: typeof invoke,
  checks: Checks,
) => createAsync(fn, checks);

export const inspect = (builder: ReturnType<typeof build>) =>
  ({
    defined: builder !== undefined,
    hasProvideRejections: typeof builder.provideRejections === 'function',
    hasProvide: typeof builder.provide === 'function',
    provideIsAlias: builder.provide === builder.provideRejections,
  }) as const;
