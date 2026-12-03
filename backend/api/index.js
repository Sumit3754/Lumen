'use strict';

// Vercel serverless entry point: every request is rewritten here (see vercel.json)
// and handled by the same Express app used locally by src/server.js.
module.exports = require('../src/app');
