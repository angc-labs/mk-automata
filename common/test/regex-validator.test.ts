import { describe, expect, it } from 'vitest';
import { assertValidRegex, validateRegex } from '../src/parser/regex-validator.js';

describe('validateRegex', () => {
  it('valida expresiones regulares bien formadas', () => {
    expect(validateRegex('(a|b)*abb').isValid).toBe(true);
    expect(validateRegex('(0|1)*0').isValid).toBe(true);
    expect(validateRegex('a*').isValid).toBe(true);
    expect(validateRegex('a|b').isValid).toBe(true);
    expect(validateRegex('(a|ε)*').isValid).toBe(true);
  });

  it('detecta expresión vacía', () => {
    const res = validateRegex('');
    expect(res.isValid).toBe(false);
    expect(res.error).toMatch(/no puede estar vacía/);
  });

  it('detecta paréntesis desbalanceados', () => {
    expect(validateRegex('(a|b').isValid).toBe(false);
    expect(validateRegex('a|b)').isValid).toBe(false);
    expect(validateRegex('((a|b)*').isValid).toBe(false);
  });

  it('detecta paréntesis vacíos', () => {
    const res = validateRegex('a()b');
    expect(res.isValid).toBe(false);
    expect(res.error).toMatch(/Paréntesis vacíos/);
  });

  it('detecta operadores unarios sin operando izquierdo', () => {
    expect(validateRegex('*a').isValid).toBe(false);
    expect(validateRegex('(*a)').isValid).toBe(false);
    expect(validateRegex('a|*b').isValid).toBe(false);
  });

  it('detecta operadores binarios sin operando izquierdo o derecho', () => {
    expect(validateRegex('|a').isValid).toBe(false);
    expect(validateRegex('a|').isValid).toBe(false);
    expect(validateRegex('a||b').isValid).toBe(false);
    expect(validateRegex('(a|)b').isValid).toBe(false);
  });

  it('assertValidRegex lanza error con mensaje descriptivo', () => {
    expect(() => assertValidRegex('(a|b')).toThrowError(/Sintaxis inválida/);
  });
});
