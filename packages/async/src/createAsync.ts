import type { Fn } from '#bemedev/features/functions/types';

import { expandFn } from './libs/bemedev/globals/utils/expandFn';
import type { AsyncFunction, AsyncResult, TypeChecker } from './types';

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
 * @template F - Wrapped async function.
 * @template Checkers - Record of named boolean type checkers.
 *
 * @param fn - Async function of type {@linkcode F} to wrap.
 * @param checkers - Record of type {@linkcode Checkers} whose values are
 *   {@linkcode TypeChecker} predicates.
 *
 * @returns An object of type {@linkcode AsyncFunction} exposing
 *   `provideRejections` and its `provide` alias.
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

    return expandFn(main, {
      use: main,
      get rejections() {
        return rejections;
      },
    });
  };

  return {
    provideRejections,
    provide: provideRejections,

    get checkers() {
      return checkers;
    },
  };
};
