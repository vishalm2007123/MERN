const rateLimit = require('express-rate-limit');
const aiRateLimit = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    limit:5,
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    message: 'Too many requests from this IP, please try again after a minute'
});
module.exports = aiRateLimit;
