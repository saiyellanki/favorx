const MIN_SECRET_LENGTH = 32;

// Reject placeholders and well-known development patterns without embedding
// any previously committed secret value.
const WEAK_SECRET_PATTERNS = [
  /change(?:me|[-_ ]?this)/i,
  /placeholder/i,
  /replace[-_ ]?with/i,
  /your[-_ ]?(jwt|refresh|secret|token|password)/i,
  /^(jwt|refresh)[-_ ]?secret$/i,
  /secret[-_ ]?key/i,
  /dev[-_ ]?(secret|refresh|jwt|key)/i,
  /example/i,
  /^(secret|password|changeme|jwt|token|test|default)$/i,
  /(.)\1{7,}/
];

function normalizeSecret(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim();
}

function isAcceptableSecret(value) {
  const secret = normalizeSecret(value);
  if (secret.length < MIN_SECRET_LENGTH) {
    return false;
  }
  if (WEAK_SECRET_PATTERNS.some((pattern) => pattern.test(secret))) {
    return false;
  }
  if (new Set(secret).size < 8) {
    return false;
  }
  return true;
}

function jwtSecretProblems(env = process.env) {
  const jwtSecret = normalizeSecret(env.JWT_SECRET);
  const refreshSecret = normalizeSecret(env.REFRESH_TOKEN_SECRET);
  const problems = [];

  if (!isAcceptableSecret(jwtSecret)) {
    problems.push('JWT_SECRET');
  }
  if (!isAcceptableSecret(refreshSecret)) {
    problems.push('REFRESH_TOKEN_SECRET');
  }
  if (
    problems.length === 0 &&
    jwtSecret === refreshSecret
  ) {
    problems.push('JWT_SECRET', 'REFRESH_TOKEN_SECRET');
  }

  return problems;
}

function assertJwtSecrets(env = process.env) {
  const problems = [...new Set(jwtSecretProblems(env))];
  if (problems.length === 0) {
    return;
  }

  console.error(
    `Refusing to start: ${problems.join(' and ')} must be a unique random value of at least ${MIN_SECRET_LENGTH} characters. Placeholder and default secrets are rejected.`
  );
  process.exit(1);
}

module.exports = {
  MIN_SECRET_LENGTH,
  isAcceptableSecret,
  jwtSecretProblems,
  assertJwtSecrets
};
