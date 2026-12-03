import { deploymentSpecs, type ComposeResponseT } from '@openchoreo/genui-core';
import { matchPrompt } from './promptMatcher';

/**
 * Deterministic composition for the local demo.
 *
 * Returns the same response contract expected from a real LLM,
 * but selects an existing fixture rather than calling a model.
 */
export function composeMockPrompt(prompt: string): ComposeResponseT {
  const preset = matchPrompt(prompt);

  if (!preset) {
    return {
      type: 'refusal',
      reason: 'out_of_scope',
      message: "I can't build that yet. Try asking about deployments.",
    };
  }

  return {
    type: 'spec',
    spec: deploymentSpecs[preset],
  };
}
