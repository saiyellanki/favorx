const helmet = require('helmet');
const config = require('../config/config');

function imageSources() {
  const sources = ["'self'", 'data:'];
  const bucket = config.aws && config.aws.s3Bucket;
  const region = config.aws && config.aws.region;
  if (typeof bucket === 'string' && /^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(bucket)) {
    sources.push(`https://${bucket}.s3.amazonaws.com`);
    if (typeof region === 'string' && /^[a-z0-9-]+$/.test(region)) {
      sources.push(`https://${bucket}.s3.${region}.amazonaws.com`);
    }
  }
  return sources;
}

const securityMiddleware = {
  /**
   * Configure security headers
   */
  securityHeaders: helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: imageSources(),
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
        frameAncestors: ["'self'"]
      }
    },
    crossOriginEmbedderPolicy: false,
    frameguard: { action: 'sameorigin' },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
  }),

  /**
   * Prevent clickjacking
   */
  preventClickjacking: (req, res, next) => {
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    next();
  }
};

module.exports = securityMiddleware; 