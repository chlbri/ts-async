import { createTests } from '@bemedev/dev-utils/vitest-extended';

import {
  alias,
  build,
  buildMulti,
  checks,
  inspect,
  invokeWithCount,
  multiAlias,
  multiProvided,
  provided,
} from './fixtures';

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

  describe('#05 => createAsync with at least 2 args', () => {
    const { acceptation, success } = createTests(buildMulti, { transform: inspect });
    describe('#00 => Acceptation', acceptation);

    describe(
      '#01 => success',
      success({
        invite: 'wraps a two-argument async function',
        parameters: [invokeWithCount, checks],
        expected: {
          defined: true,
          hasProvide: true,
          hasProvideRejections: true,
          provideIsAlias: true,
        },
      }),
    );
  });

  describe('#06 => provideRejections with at least 2 args', () => {
    const { acceptation, success, fails } = createTests(multiProvided);
    describe('#00 => Acceptation', acceptation);

    describe(
      '#01 => success',
      success(
        {
          invite: 'resolves with two arguments',
          parameters: ['alice', 2],
          expected: 'user:alice:2',
        },
        {
          invite: 'routes a NotFoundError with two arguments',
          parameters: ['missing', 1],
          expected: 'not-found',
        },
        {
          invite: 'routes an UnauthorizedError with two arguments',
          parameters: ['forbidden', 3],
          expected: 'unauthorized',
        },
      ),
    );

    describe(
      '#02 => fails',
      fails({
        invite: 'rethrows an unexpected rejection with two arguments',
        parameters: ['unknown', 1],
        error: 'unexpected failure',
      }),
    );
  });

  describe('#07 => provide with at least 2 args', () => {
    const { acceptation, success } = createTests(multiAlias);
    describe('#00 => Acceptation', acceptation);

    describe(
      '#01 => success',
      success(
        {
          invite: 'behaves like provideRejections with two arguments',
          parameters: ['alice', 2],
          expected: 'user:alice:2',
        },
        {
          invite: 'routes rejections with two arguments',
          parameters: ['missing', 4],
          expected: 'not-found',
        },
      ),
    );
  });

  describe('#08 => use with at least 2 args', () => {
    const { acceptation, success } = createTests(multiProvided.use);
    describe('#00 => Acceptation', acceptation);

    describe(
      '#01 => success',
      success(
        {
          invite: 'resolves like the direct call with two arguments',
          parameters: ['bob', 5],
          expected: 'user:bob:5',
        },
        {
          invite: 'routes rejections like the direct call with two arguments',
          parameters: ['missing', 6],
          expected: 'not-found',
        },
      ),
    );
  });
});
