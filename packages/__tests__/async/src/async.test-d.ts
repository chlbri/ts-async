import { NotFoundError, provided, request, UnauthorizedError } from './fixtures';

describe('#04 => typings', () => {
  type Params = Parameters<typeof request.provideRejections>[0];

  test('#01 => provided callable matches the wrapped parameters', () =>
    expectTypeOf<Parameters<typeof provided>>().toEqualTypeOf<[id: string]>());

  test('#02 => use matches the wrapped parameters', () =>
    expectTypeOf<Parameters<typeof provided.use>>().toEqualTypeOf<[id: string]>());

  test('#03 => isNotFound handler receives NotFoundError', () =>
    expectTypeOf<
      Parameters<Params['isNotFound']>[0]
    >().toEqualTypeOf<NotFoundError>());

  test('#04 => isUnauthorized handler receives UnauthorizedError', () =>
    expectTypeOf<
      Parameters<Params['isUnauthorized']>[0]
    >().toEqualTypeOf<UnauthorizedError>());
});
