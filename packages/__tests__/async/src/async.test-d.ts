import type {
  AsyncFn,
  AsyncFunction,
  AsyncProvided,
  AsyncResult,
  Rejections,
  TypeChecker,
} from '@bemedev/async/types';

import {
  checks,
  invoke,
  invokeWithCount,
  multiProvided,
  NotFoundError,
  provided,
  request,
  UnauthorizedError,
} from './fixtures';

describe('#01 => exported types', () => {
  describe('#01 => AsyncFn', () => {
    test('#01 => accepts explicit parameters and result', () =>
      expectTypeOf<AsyncFn<[id: string], Promise<string>>>().toEqualTypeOf<
        (id: string) => Promise<string>
      >());

    test('#02 => defaults to any args and any promise', () =>
      expectTypeOf<AsyncFn>().toEqualTypeOf<(...args: any[]) => Promise<any>>());
  });

  describe('#02 => TypeChecker', () => {
    test('#01 => narrows an unknown value', () =>
      expectTypeOf<TypeChecker>().toEqualTypeOf<
        (value: unknown) => value is unknown
      >());
  });

  describe('#03 => Rejections', () => {
    test('#01 => maps every checker to a narrowed handler', () =>
      expectTypeOf<Rejections<typeof checks, string>>().toEqualTypeOf<{
        isNotFound: (error: NotFoundError) => string | void;
        isUnauthorized: (error: UnauthorizedError) => string | void;
      }>());

    test('#02 => handlers resolve to the wrapped result', () =>
      expectTypeOf<
        ReturnType<Rejections<typeof checks, string>['isNotFound']>
      >().toEqualTypeOf<string | void>());
  });

  describe('#04 => AsyncResult', () => {
    test('#01 => adds void to the awaited result', () =>
      expectTypeOf<AsyncResult<typeof invoke>>().toEqualTypeOf<string | void>());

    test('#02 => handles a two-argument function', () =>
      expectTypeOf<AsyncResult<typeof invokeWithCount>>().toEqualTypeOf<
        string | void
      >());
  });

  describe('#05 => AsyncProvided', () => {
    test('#01 => mirrors a single-argument function', () =>
      expectTypeOf<Parameters<AsyncProvided<typeof invoke>>>().toEqualTypeOf<
        [id: string]
      >());

    test('#02 => mirrors a two-argument function', () =>
      expectTypeOf<
        Parameters<AsyncProvided<typeof invokeWithCount>>
      >().toEqualTypeOf<[id: string, count: number]>());

    test('#03 => use mirrors the wrapped parameters', () =>
      expectTypeOf<Parameters<AsyncProvided<typeof invoke>['use']>>().toEqualTypeOf<
        [id: string]
      >());

    test('#04 => resolves to a promise of the async result', () =>
      expectTypeOf<ReturnType<AsyncProvided<typeof invoke>>>().toEqualTypeOf<
        Promise<string | void>
      >());
  });

  describe('#06 => AsyncFunction', () => {
    test('#01 => keeps the checker record', () =>
      expectTypeOf<
        AsyncFunction<typeof invoke, typeof checks>['checkers']
      >().toEqualTypeOf<typeof checks>());

    test('#02 => provide yields a callable mirroring parameters', () =>
      expectTypeOf<
        Parameters<
          ReturnType<AsyncFunction<typeof invoke, typeof checks>['provide']>
        >
      >().toEqualTypeOf<[id: string]>());

    test('#03 => provideRejections yields a callable mirroring parameters', () =>
      expectTypeOf<
        Parameters<
          ReturnType<
            AsyncFunction<typeof invoke, typeof checks>['provideRejections']
          >
        >
      >().toEqualTypeOf<[id: string]>());
  });
});

describe('#02 => inferred signatures', () => {
  type Params = Parameters<typeof request.provideRejections>[0];

  test('#01 => createAsync returns an AsyncFunction', () =>
    expectTypeOf(request).toEqualTypeOf<
      AsyncFunction<typeof invoke, typeof checks>
    >());

  test('#02 => provided callable matches the wrapped parameters', () =>
    expectTypeOf<Parameters<typeof provided>>().toEqualTypeOf<[id: string]>());

  test('#03 => use matches the wrapped parameters', () =>
    expectTypeOf<Parameters<typeof provided.use>>().toEqualTypeOf<[id: string]>());

  test('#04 => two-argument provided callable matches parameters', () =>
    expectTypeOf<Parameters<typeof multiProvided>>().toEqualTypeOf<
      [id: string, count: number]
    >());

  test('#05 => two-argument use matches parameters', () =>
    expectTypeOf<Parameters<typeof multiProvided.use>>().toEqualTypeOf<
      [id: string, count: number]
    >());

  test('#06 => isNotFound handler receives NotFoundError', () =>
    expectTypeOf<
      Parameters<Params['isNotFound']>[0]
    >().toEqualTypeOf<NotFoundError>());

  test('#07 => isUnauthorized handler receives UnauthorizedError', () =>
    expectTypeOf<
      Parameters<Params['isUnauthorized']>[0]
    >().toEqualTypeOf<UnauthorizedError>());
});
