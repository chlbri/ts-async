// #endregion
// | ((value: unknown) => boolean);

/**
 * Yields `true` when `T` and `U` are mutually assignable, otherwise `false`.
 *
 * @template T - First type to compare.
 * @template U - Second type to compare.
 */
/**
 * Equals type - Auto-generated expression
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Equals<T, U> = T extends U ? (U extends T ? true : false) : false;
