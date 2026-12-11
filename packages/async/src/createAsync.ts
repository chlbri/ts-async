import { expandFn } from './libs/bemedev/globals/utils/expandFn';

/** Any callable function. */
type AnyFunction = (...args: any[]) => any;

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
type Rejections<Checkers extends Record<string, TypeChecker>, Resolved> = {
  [Key in keyof Checkers]: (error: Narrowed<Checkers[Key]>) => Resolved | void;
};

/**
 * Arguments accepted by the function returned by {@linkcode createAsync}.
 *
 * @template Fn - Wrapped async function.
 * @template Checkers - Record of named type checkers.
 */
type AsyncArguments<
  Fn extends AnyFunction,
  Checkers extends Record<string, TypeChecker>,
> = {
  args: Parameters<Fn>;
  rejections: Rejections<Checkers, Awaited<ReturnType<Fn>>>;
};

/** Result of the function returned by {@linkcode createAsync}. */
type AsyncResult<Fn extends AnyFunction> = Awaited<ReturnType<Fn>> | void;

/**
 * Callable returned by {@linkcode createAsync}.
 *
 * Possesses a `use` member exposing the exact same signature as the direct
 * call.
 *
 * @template Fn - Wrapped async function.
 * @template Checkers - Record of named type checkers.
 */
export type AsyncFunction<
  Fn extends AnyFunction,
  Checkers extends Record<string, TypeChecker>,
> = {
  /**
   * Runs the wrapped function with {@linkcode AsyncArguments.args} and routes
   * any rejection through the matching checker.
   *
   * @param params - Arguments and rejection handlers.
   *
   * @returns The resolved value, or the value returned by the matching
   *   rejection handler.
   */
  (params: AsyncArguments<Fn, Checkers>): Promise<AsyncResult<Fn>>;

  /**
   * Alias member exposing the exact same signature as the direct call.
   */
  use: (params: AsyncArguments<Fn, Checkers>) => Promise<AsyncResult<Fn>>;
};

/**
 * Wraps an async function with a record of boolean type checkers so its
 * rejections become typed and iterable.
 *
 * The returned function takes a single object holding the function arguments
 * (`args`) and a handler for every known rejection (`rejections`). When the
 * wrapped function rejects, each checker is tested in declaration order and the
 * matching handler is invoked with the narrowed rejection. Unmatched rejections
 * are re-thrown.
 *
 * The returned function is expanded with the `expandFn` utility, exposing a
 * `use` member with the exact same signature as the direct call.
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
 *   await fetchUser({
 *     args: ['48'],
 *     rejections: {
 *       isNotFound: error => ({ id: error.message }),
 *       isUnauthorized: () => undefined,
 *     },
 *   });
 *   ```;
 *
 * @template Fn - Wrapped async function.
 * @template Checkers - Record of named boolean type checkers.
 *
 * @param fn - Async function of type {@linkcode Fn} to wrap.
 * @param checkers - Record of named boolean type checkers of type
 *   `Checkers`.
 *
 * @returns An expanded async function of type {@linkcode AsyncFunction}.
 */
export const createAsync = <
  Fn extends AnyFunction,
  const Checkers extends Record<string, TypeChecker>,
>(
  fn: Fn,
  checkers: Checkers,
): AsyncFunction<Fn, Checkers> => {
  const main = async ({
    args,
    rejections,
  }: AsyncArguments<Fn, Checkers>): Promise<AsyncResult<Fn>> => {
    try {
      return await fn(...args);
    } catch (error: unknown) {
      for (const key of Object.keys(checkers)) {
        const checker = checkers[key];
        if (checker(error)) {
          const handler = rejections[key] as (error: unknown) => AsyncResult<Fn>;
          return handler(error);
        }
      }

      throw error;
    }
  };

  return expandFn(main, { use: main }) as AsyncFunction<Fn, Checkers>;
};
