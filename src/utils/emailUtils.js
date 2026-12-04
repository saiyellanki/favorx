const DISPOSABLE_DOMAINS = new Set([
  '10minutemail.com',
  'dispostable.com',
  'getnada.com',
  'guerrillamail.com',
  'guerrillamailblock.com',
  'mailinator.com',
  'sharklasers.com',
  'temp-mail.org',
  'tempmail.com',
  'throwawaymail.com',
  'trashmail.com',
  'yopmail.com'
]);

function isDisposableEmail(email) {
  if (typeof email !== 'string') {
    return false;
  }
  const domain = email.split('@').pop().toLowerCase();
  return DISPOSABLE_DOMAINS.has(domain);
}

module.exports = {
  isDisposableEmail
};
