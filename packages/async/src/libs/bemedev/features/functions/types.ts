/**
 * Generic function type.
 *
 * @template Args - Tuple of the function parameters.
 * @template R - Type returned by the function.
 */
/**
 * Fn type - Auto-generated expression
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Fn<Args extends any[] = any[], R = any> = (...args: Args) => R;

/**
 * Function augmented with extension members.
 *
 * Intersects the extension object `Tr` with the main function type `Main`.
 *
 * @template Main - Base function type.
 * @template Tr - Type of the extension members.
 */
/**
 * FnBasic type - Auto-generated expression
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type FnBasic<Main extends Fn, Tr extends object> = Tr & Main;
/**
 * OnlyFn type - Auto-generated expression
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type OnlyFn<T extends Fn> = { (...args: Parameters<T>): ReturnType<T> };
