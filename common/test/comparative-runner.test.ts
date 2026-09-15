import { describe, expect, it } from 'vitest';
import { compareAutomataPipeline } from '../src/simulation/comparative-runner.js';

describe('comparador integral de automatas', () => {
  it('valida consistencia de aceptacion entre todas las variantes para (a|b)*abb', () => {
    const result = compareAutomataPipeline('(a|b)*abb', 'ababb');

    expect(result.allAcceptedMatch).toBe(true);
    expect(result.nfaSimulation.accepted).toBe(true);
    expect(result.dfaSubsetSimulation.accepted).toBe(true);
    expect(result.dfaMinimizedSimulation.accepted).toBe(true);
    expect(result.dfaDirectSimulation?.accepted).toBe(true);
    expect(result.postfixRegex.length).toBeGreaterThan(0);
  });

  it('valida consistencia de rechazo entre todas las variantes para (a|b)*abb', () => {
    const result = compareAutomataPipeline('(a|b)*abb', 'ab');

    expect(result.allAcceptedMatch).toBe(true);
    expect(result.nfaSimulation.accepted).toBe(false);
    expect(result.dfaSubsetSimulation.accepted).toBe(false);
    expect(result.dfaMinimizedSimulation.accepted).toBe(false);
    expect(result.dfaDirectSimulation?.accepted).toBe(false);
  });

  it('valida consistencia para cadenas vacias en cerradura kleene', () => {
    const result = compareAutomataPipeline('(a|b)*', '');

    expect(result.allAcceptedMatch).toBe(true);
    expect(result.nfaSimulation.accepted).toBe(true);
  });
});
