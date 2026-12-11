import { NotFoundError, request, UnauthorizedError } from './fixtures';

describe('#04 => typings', () => {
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
