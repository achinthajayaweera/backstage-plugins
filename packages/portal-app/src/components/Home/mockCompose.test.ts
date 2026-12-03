import { ComposeResponse, deploymentSpecs } from '@openchoreo/genui-core';
import { composeMockPrompt } from './mockCompose';

describe('composeMockPrompt', () => {
  it.each([
    ['deployments by environment', 'byEnvironment'],
    ['how many active deployments', 'activeCount'],
    ['deployments per day', 'perDay'],
    ['deployments by status', 'byStatus'],
  ] as const)('returns a valid spec for %s', (prompt, preset) => {
    const response = composeMockPrompt(prompt);

    expect(ComposeResponse.safeParse(response).success).toBe(true);
    expect(response).toEqual({
      type: 'spec',
      spec: deploymentSpecs[preset],
    });
  });

  it('returns a structured refusal for unsupported requests', () => {
    const response = composeMockPrompt('show me the weather');

    expect(ComposeResponse.safeParse(response).success).toBe(true);
    expect(response).toMatchObject({
      type: 'refusal',
      reason: 'out_of_scope',
    });
  });
});
