const assert = require('node:assert/strict');
const test = require('node:test');
const { isAcceptableSecret, jwtSecretProblems } = require('./validateSecrets');

function randomSecret() {
  return `Kx7mQ2pL9vR4nW8sT1uY6cH3bJ5dF0aG${Date.now().toString(36)}Z`;
}

test('rejects missing, short, placeholder, and low-entropy secrets', () => {
  assert.equal(isAcceptableSecret(undefined), false);
  assert.equal(isAcceptableSecret(''), false);
  assert.equal(isAcceptableSecret('   '), false);
  assert.equal(isAcceptableSecret('short-secret'), false);
  assert.equal(isAcceptableSecret(`replace-with-${'a'.repeat(40)}`), false);
  assert.equal(isAcceptableSecret(`dev-secret-${'b'.repeat(40)}`), false);
  assert.equal(isAcceptableSecret(`your_jwt_${'c'.repeat(40)}`), false);
  assert.equal(isAcceptableSecret('a'.repeat(40)), false);
});

test('accepts a long high-entropy secret', () => {
  assert.equal(isAcceptableSecret(randomSecret()), true);
});

test('requires the access and refresh secrets to be strong and different', () => {
  const secret = randomSecret();
  const other = `${randomSecret()}x`;

  assert.deepEqual(jwtSecretProblems({}), ['JWT_SECRET', 'REFRESH_TOKEN_SECRET']);
  assert.deepEqual(
    jwtSecretProblems({ JWT_SECRET: secret, REFRESH_TOKEN_SECRET: secret }),
    ['JWT_SECRET', 'REFRESH_TOKEN_SECRET']
  );
  assert.deepEqual(
    jwtSecretProblems({ JWT_SECRET: secret, REFRESH_TOKEN_SECRET: other }),
    []
  );
});
