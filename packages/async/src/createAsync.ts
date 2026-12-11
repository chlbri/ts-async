import { Fn } from '#bemedev/features/functions/types';

import { expandFn } from './libs/bemedev/globals/utils/expandFn';

/** Predicate narrowing an unknown value to a rejection type. */
type TypeChecker = (value: unknown) => value is unknown;

/**
 * Extracts the type narrowed by a {@linkcode TypeChecker}.
 *
 * @template Checker - Type checker to inspect.
 */
type Narrowed<Checker> = Checker extends ((value: unknown) => value is infer Value)
  ? Value
  : never;

/**
 * Handlers invoked for each known rejection.
 *
 * Each handler receives the rejection narrowed to the type of its matching
 * {@linkcode TypeChecker} and may return a fallback resolved value.
 *
 * @template Checkers - Record of named type checkers.
 * @template Resolved - Type resolved by the wrapped function.
 */
type Rejections<
  Checkers extends Record<string, TypeChecker> = Record<string, TypeChecker>,
  Resolved = any,
> = {
  [Key in keyof Checkers]: (error: Narrowed<Checkers[Key]>) => Resolved | void;
};

/** Result of the function returned by {@linkcode createAsync}. */
type AsyncResult<F extends Fn> = Awaited<ReturnType<F>> | void;

/**
 * Callable obtained after providing the rejection handlers.
 *
 * It mirrors the wrapped function parameters exactly, so a function with
 * several parameters yields a callable that expects the same arguments.
 *
 * Possesses a `use` member exposing the exact same signature as the direct
 * call.
 *
 * @template F - Wrapped async function.
 */
export type AsyncProvided<F extends Fn = Fn, R = Rejections> = {
  /**
   * Runs the wrapped function with the given arguments and routes any
   * rejection through the matching checker.
   *
   * @param args - Arguments forwarded to the wrapped function.
   *
   * @returns The resolved value, or the value returned by the matching
   *   rejection handler.
   */
  (...args: Parameters<F>): Promise<AsyncResult<F>>;

  rejections: R;

  /**
   * Alias member exposing the exact same signature as the direct call.
   *
   * @param args - Arguments forwarded to the wrapped function.
   *
   * @returns The resolved value, or the value returned by the matching
   *   rejection handler.
   */
  use: (...args: Parameters<F>) => Promise<AsyncResult<F>>;
};

/**
 * Object returned by {@linkcode createAsync}.
 *
 * Instead of taking arguments directly, it exposes `provideRejections` (and its
 * alias `provide`). Providing the rejection handlers returns an
 * {@linkcode AsyncProvided} callable reflecting the wrapped function
 * parameters.
 *
 * @template F - Wrapped async function.
 * @template Checkers - Record of named type checkers.
 */
export type AsyncFunction<
  F extends Fn,
  Checkers extends Record<string, TypeChecker>,
> = {
  /**
   * Provides a handler for every known rejection and returns a callable
   * mirroring the wrapped function parameters.
   *
   * @param rejections - Rejection handlers, one per checker key.
   *
   * @returns A callable forwarding its arguments to the wrapped function.
   */
  provideRejections: <R extends Rejections<Checkers, Awaited<ReturnType<F>>>>(
    rejections: R,
  ) => AsyncProvided<F, R>;

  /**
   * Alias member exposing the exact same signature as
   * {@linkcode AsyncFunction.provideRejections}.
   *
   * @param rejections - Rejection handlers, one per checker key.
   *
   * @returns A callable forwarding its arguments to the wrapped function.
   */
  provide: <R extends Rejections<Checkers, Awaited<ReturnType<F>>>>(
    rejections: R,
  ) => AsyncProvided<F, R>;

  checkers: Checkers;
};

/**
 * Wraps an async function with a record of boolean type checkers so its
 * rejections become typed and iterable.
 *
 * The returned object exposes `provideRejections` (aliased `provide`) which
 * takes a handler for every known rejection (`rejections`). It returns a
 * callable mirroring the wrapped function parameters, expanded with `use`. When
 * the wrapped function rejects, each checker is tested in declaration order and
 * the matching handler is invoked with the narrowed rejection. Unmatched
 * rejections are re-thrown.
 *
 * @example
 *   ```ts
 *   class NotFound extends Error {}
 *   class Unauthorized extends Error {}
 *
 *   const fetchUser = createAsync(
 *     async (id: string) => {
 *       if (id === 'missing') throw new NotFound('missing');
 *       if (id === 'anon') throw new Unauthorized('anon');
 *       return { id };
 *     },
 *     {
 *       isNotFound: (error): error is NotFound => error instanceof NotFound,
 *       isUnauthorized: (error): error is Unauthorized =>
 *         error instanceof Unauthorized,
 *     },
 *   );
 *
 *   const request = fetchUser.provideRejections({
 *     isNotFound: error => ({ id: error.message }),
 *     isUnauthorized: () => undefined,
 *   });
 *
 *   await request('48');
 *   await request.use('48');
 *   ```;
 *
 * @template Fn - Wrapped async function.
 * @template Checkers - Record of named boolean type checkers.
 *
 * @param fn - Async function of type {@linkcode F} to wrap.
 * @param checkers - Record of named boolean type checkers of type
 *   `Checkers`.
 *
 * @returns An object exposing `provideRejections` and its `provide` alias.
 */
export const createAsync = <
  F extends Fn,
  const Checkers extends Record<string, TypeChecker>,
>(
  fn: F,
  checkers: Checkers,
): AsyncFunction<F, Checkers> => {
  type Rejections = AsyncFunction<F, Checkers>['provideRejections'];

  const provideRejections: Rejections = rejections => {
    const main = async (...args: Parameters<F>): Promise<AsyncResult<F>> => {
      try {
        return await fn(...args);
      } catch (error: unknown) {
        for (const key of Object.keys(checkers)) {
          const checker = checkers[key];
          if (checker(error)) {
            const handler = rejections[key];
            return handler(error as any);
          }
        }

        throw error;
      }
    };

    return expandFn(main, { use: main, rejections });
  };

  return { provideRejections, provide: provideRejections, checkers };
};
