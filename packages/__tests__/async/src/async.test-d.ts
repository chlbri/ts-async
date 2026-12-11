import { createAsync } from '@bemedev/async';

describe('#04 => typings', () => {
  class NotFoundError extends Error {}

  class UnauthorizedError extends Error {}

  const invoke = async (id: string) => {
    if (id === 'missing') throw new NotFoundError('missing user');
    if (id === 'forbidden') throw new UnauthorizedError('forbidden user');
    if (id === 'unknown') throw new Error('unexpected failure');
    if (id === 'boom') throw new Error('boom failure');

    return `user:${id}`;
  };

  const checkers = {
    isNotFound: (error: unknown): error is NotFoundError =>
      error instanceof NotFoundError,
    isUnauthorized: (error: unknown): error is UnauthorizedError =>
      error instanceof UnauthorizedError,
  };

  const request = createAsync(invoke, checkers);
  type Params = Parameters<typeof request>[0];

  test('#01 => args match the wrapped parameters', () =>
    expectTypeOf<Params['args']>().toEqualTypeOf<[id: string]>());

  test('#02 => isNotFound handler receives NotFoundError', () =>
    expectTypeOf<
      Parameters<Params['rejections']['isNotFound']>[0]
    >().toEqualTypeOf<NotFoundError>());

  test('#03 => isUnauthorized handler receives UnauthorizedError', () =>
    expectTypeOf<
      Parameters<Params['rejections']['isUnauthorized']>[0]
    >().toEqualTypeOf<UnauthorizedError>());
});
