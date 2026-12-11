import type { Fn } from '#bemedev/features/functions/types';

/**
 * Async function alias.
 *
 * Mirrors the generic function type {@linkcode Fn}, constraining the arguments
 * to a tuple and the return value to a promise.
 *
 * @template A - Tuple of the function arguments, defaults to `any[]`.
 * @template R - Promise returned by the function, defaults to `Promise<any>`.
 */
export type AsyncFn<
  A extends any[] = any[],
  R extends Promise<any> = Promise<any>,
> = Fn<A, R>;

/**
 * Boolean type checker used to narrow a rejection.
 *
 * @param value - Value to inspect.
 *
 * @returns `true` when the value is of the narrowed type.
 */
export type TypeChecker = (value: unknown) => value is unknown;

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
export type Rejections<
  Checkers extends Record<string, TypeChecker> = Record<string, TypeChecker>,
  Resolved = any,
> = {
  [Key in keyof Checkers]: (error: Narrowed<Checkers[Key]>) => Resolved | void;
};

/**
 * Result of the function returned by {@linkcode createAsync}.
 *
 * Equals the awaited return type of the wrapped function, widened with `void`
 * to account for rejection handlers that resolve without a value.
 *
 * @template F - Wrapped async function.
 */
export type AsyncResult<F extends Fn> = Awaited<ReturnType<F>> | void;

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

  /** Rejection handlers supplied when the callable was created. */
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

  /** Record of named type checkers used to route rejections. */
  checkers: Checkers;
};
