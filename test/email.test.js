import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidEmail, validateEmail, EMAIL_ERROR_MESSAGE } from '../src/validation/email.js';

const invalid = [
  'usuario@.com',
  'usuario@com',
  'usuario@dominio.',
  'usuario@dominio..com',
  '.usuario@dominio.com',
  'usuario.@dominio.com',
  'usu..ario@dominio.com',
  'usuario@-dominio.com',
  'usuario@dominio.c',
  'usuario @dominio.com',
  '@dominio.com',
  'usuario@',
  'usuario',
  'usuario@@dominio.com',
  'usu@ario@dominio.com',
  '',
  null,
  undefined,
  123,
];

const valid = [
  'usuario@dominio.com',
  'nombre.apellido@empresa.com.ar',
  'usuario+etiqueta@gmail.com',
  'user_123@sub.dominio.io',
  'a@b.co',
];

for (const email of invalid) {
  test(`rechaza ${JSON.stringify(email)}`, () => {
    assert.equal(isValidEmail(email), false);
  });
}

for (const email of valid) {
  test(`acepta ${email}`, () => {
    assert.equal(isValidEmail(email), true);
  });
}

test('validateEmail devuelve un mensaje de error claro', () => {
  assert.deepEqual(validateEmail('usuario@.com'), { valid: false, error: EMAIL_ERROR_MESSAGE });
  assert.deepEqual(validateEmail('usuario@dominio.com'), { valid: true });
});
