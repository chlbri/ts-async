# @bemedev/async

Typed async functions with strongly typed, iterable rejections.

`createAsync` wraps an async function with a record of boolean type checkers so its
rejections can be narrowed and handled, much like a typed `switch` over the possible
errors.

<br/>

## Installation

```bash
pnpm add @bemedev/async
```

<br/>

## Usage

```ts
import { createAsync } from '@bemedev/async';

class NotFound extends Error {}
class Unauthorized extends Error {}

const request = createAsync(
  async (id: string) => {
    if (id === 'missing') throw new NotFound('missing');
    if (id === 'anon') throw new Unauthorized('anon');
    return { id };
  },
  {
    isNotFound: (error): error is NotFound => error instanceof NotFound,
    isUnauthorized: (error): error is Unauthorized => error instanceof Unauthorized,
  },
);

const withRejections = request.provideRejections({
  isNotFound: error => ({ id: error.message }),
  isUnauthorized: () => undefined,
});

// The returned callable mirrors the wrapped function parameters.
const user = await withRejections('48');
```

### Providing rejections

`createAsync` returns an object that exposes a rejection provider rather than a
callable taking arguments directly:

| Member              | Description                                                         |
| ------------------- | ------------------------------------------------------------------- |
| `provideRejections` | Takes a handler per checker key and returns the callable to invoke. |
| `provide`           | Alias of `provideRejections`.                                       |
| `checkers`          | The original record of type checkers passed to `createAsync`.       |

The resulting callable mirrors the wrapped function parameters: if the wrapped
function takes several parameters, so does the callable.

When the wrapped function rejects, every checker is tested in declaration order. The
handler of the first matching checker is invoked with the narrowed rejection and its
return value becomes the result. Unmatched rejections are re-thrown.

### Multiple parameters

The provided callable forwards its arguments verbatim, so a wrapped function with
several parameters produces a callable with the same parameters:

```ts
const total = createAsync(
  async (price: number, quantity: number) => {
    if (quantity < 0) throw new NotFound('negative quantity');
    return price * quantity;
  },
  { isNotFound: (error): error is NotFound => error instanceof NotFound },
);

const compute = total.provideRejections({ isNotFound: () => 0 });

await compute(10, 3); // 30
await compute(10, -1); // 0
```

### `use`

The provided callable is expanded with `expandFn`, which attaches a `use` member
exposing the exact same signature as the direct call:

```ts
const withRejections = request.provide({
  isNotFound: error => ({ id: error.message }),
  isUnauthorized: () => undefined,
});

const user = await withRejections.use('48');
```

<br/>

## Types

The library ships type-only exports from `@bemedev/async/types`:

```ts
import type {
  AsyncFn,
  AsyncFunction,
  AsyncProvided,
  AsyncResult,
  Rejections,
  TypeChecker,
} from '@bemedev/async/types';
```

| Type            | Description                                                              |
| --------------- | ------------------------------------------------------------------------ |
| `AsyncFn`       | Generic async function alias with tuple parameters and a promise result. |
| `TypeChecker`   | Boolean predicate narrowing an unknown value.                            |
| `Rejections`    | Maps each checker key to a handler receiving the narrowed rejection.     |
| `AsyncResult`   | Awaited result of the wrapped function, widened with `void`.             |
| `AsyncProvided` | Callable returned by `provideRejections`/`provide`, with `use`.          |
| `AsyncFunction` | Object returned by `createAsync`, exposing the rejection providers.      |

<br/>

## License

MIT

<br/>

## [CHANGELOG](CHANGELOG.md)

<br/>

## Author

chlbri (bri_lvi@icloud.com)

[My GitHub](https://github.com/chlbri?tab=repositories)
