import { createTests } from '@bemedev/dev-utils/vitest-extended';

import { alias, build, inspect, provided } from './fixtures';

describe('TESTS', () => {
  describe('#01 => createAsync', () => {
    const { acceptation, success } = createTests(build, { transform: inspect });
    describe('#00 => Acceptation', acceptation);

    describe(
      '#01 => success',
      success({
        invite: 'resolves the wrapped value',
        parameters: [async () => 'data', {}],
        expected: {
          defined: true,
          hasProvide: true,
          hasProvideRejections: true,
          provideIsAlias: true,
        },
      }),
    );
  });

  describe('#02 => provideRejections', () => {
    const { acceptation, success, fails } = createTests(provided);
    describe('#00 => Acceptation', acceptation);

    describe(
      '#01 => success',
      success(
        {
          invite: 'resolves the wrapped value',
          parameters: ['alice'],
          expected: 'user:alice',
        },
        {
          invite: 'routes a NotFoundError rejection',
          parameters: ['missing'],
          expected: 'not-found',
        },
        {
          invite: 'routes an UnauthorizedError rejection',
          parameters: ['forbidden'],
          expected: 'unauthorized',
        },
      ),
    );

    describe(
      '#02 => fails',
      fails(
        {
          invite: 'rethrows an unexpected rejection',
          parameters: ['unknown'],
          error: 'unexpected failure',
        },
        {
          invite: 'rethrows another unmatched rejection',
          parameters: ['boom'],
          error: 'boom failure',
        },
      ),
    );
  });

  describe('#03 => provide', () => {
    const { acceptation, success } = createTests(alias);
    describe('#00 => Acceptation', acceptation);

    describe(
      '#01 => success',
      success({
        invite: 'behaves like provideRejections',
        parameters: ['alice'],
        expected: 'user:alice',
      }),
    );
  });

  describe('#04 => use', () => {
    const { acceptation, success } = createTests(provided.use);
    describe('#00 => Acceptation', acceptation);

    describe(
      '#01 => success',
      success(
        {
          invite: 'resolves like the direct call',
          parameters: ['bob'],
          expected: 'user:bob',
        },
        {
          invite: 'routes rejections like the direct call',
          parameters: ['missing'],
          expected: 'not-found',
        },
      ),
    );
  });
});
