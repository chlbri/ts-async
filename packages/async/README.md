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

const user = await request({
  args: ['48'],
  rejections: {
    isNotFound: error => ({ id: error.message }),
    isUnauthorized: () => undefined,
  },
});
```

### Arguments of the returned function

The returned function takes a single object:

| Property     | Description                                                       |
| ------------ | ----------------------------------------------------------------- |
| `args`       | The wrapped function parameters.                                  |
| `rejections` | A handler per checker key, receiving the narrowed rejection type. |

When the wrapped function rejects, every checker is tested in declaration order. The
handler of the first matching checker is invoked with the narrowed rejection and its
return value becomes the result. Unmatched rejections are re-thrown.

### `use`

The returned function is expanded with `expandFn`, which attaches a `use` member
exposing the exact same signature as the direct call:

```ts
const user = await request.use({
  args: ['48'],
  rejections: {
    isNotFound: error => ({ id: error.message }),
    isUnauthorized: () => undefined,
  },
});
```

<br/>

## License

MIT

<br/>

## [CHANGELOG](CHANGELOG.md)

<br/>

## Author

chlbri (bri_lvi@icloud.com)

[My GitHub](https://github.com/chlbri?tab=repositories)
