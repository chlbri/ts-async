import { createTests } from '@bemedev/dev-utils/vitest-extended';

import { build, inspect, rejections, request } from './fixtures';

describe('TESTS', () => {
  describe('#01 => createAsync', () => {
    const { acceptation } = createTests(build, { transform: inspect });

    describe('#00 => Acceptation', acceptation);
  });

  describe('#02 => request', () => {
    const { acceptation, success, fails } = createTests(request);

    describe('#00 => Acceptation', acceptation);

    describe(
      '#01 => success',
      success(
        {
          invite: 'resolves the wrapped value',
          parameters: { args: ['alice'], rejections },
          expected: 'user:alice',
        },
        {
          invite: 'routes a NotFoundError rejection',
          parameters: { args: ['missing'], rejections },
          expected: 'not-found',
        },
        {
          invite: 'routes an UnauthorizedError rejection',
          parameters: { args: ['forbidden'], rejections },
          expected: 'unauthorized',
        },
      ),
    );

    describe(
      '#02 => fails',
      fails(
        {
          invite: 'rethrows an unexpected rejection',
          parameters: { args: ['unknown'], rejections },
          error: 'unexpected failure',
        },
        {
          invite: 'rethrows another unmatched rejection',
          parameters: { args: ['boom'], rejections },
          error: 'boom failure',
        },
      ),
    );
  });

  describe('#03 => use', () => {
    const { acceptation, success } = createTests(request.use);

    describe('#00 => Acceptation', acceptation);

    describe(
      '#01 => success',
      success(
        {
          invite: 'resolves like the direct call',
          parameters: { args: ['bob'], rejections },
          expected: 'user:bob',
        },
        {
          invite: 'routes rejections like the direct call',
          parameters: { args: ['missing'], rejections },
          expected: 'not-found',
        },
      ),
    );
  });
});
