const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

// Exercise the actual middleware and route loading without accessing MongoDB,
// sending email, starting cron jobs, or loading local credentials.
const setup = `
  const Module = require('node:module');
  const load = Module._load;
  Module._load = function (name, parent, isMain) {
    if (name === 'dotenv') return { config() {} };
    if (['./config/db', './config/bootstrapAdmin', './config/bootstrapEmailTemplates'].includes(name)) return async () => {};
    if (name === './services/keepAlive') return () => {};
    if (name === './services/integrationChangeStream') return {
      startIntegrationChangeStream: async () => {
        if (process.env.TEST_FAIL_STARTUP) throw new Error('index migration failed');
        return async () => {};
      },
    };
    return load.apply(this, arguments);
  };
  require('mongoose').disconnect = async () => console.log('Database disconnected');
  require('./models/BlockedIP').findOne = async () => null;
`;

function run(script, env = {}) {
  return spawnSync(process.execPath, ['-e', setup + script], {
    cwd: path.resolve(__dirname, '..'),
    env: { PATH: process.env.PATH, NODE_ENV: 'test', PORT: '0', ...env },
    encoding: 'utf8', timeout: 10000,
  });
}

test('backend loads all routes and serves the health endpoint', () => {
  const result = run(`
    const app = require('./server');
    const listen = app.listen.bind(app);
    app.listen = (...args) => {
      const server = listen(...args);
      server.once('listening', async () => {
        try {
          const response = await fetch('http://127.0.0.1:' + server.address().port + '/api/health');
          const body = await response.json();
          if (response.status !== 200 || body.success !== true) throw new Error('Health check failed');
          console.log('Health check passed');
        } catch (error) {
          console.error(error);
          process.exitCode = 1;
        } finally {
          server.close();
        }
      });
      return server;
    };
  `);
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Health check passed/);
  assert.doesNotMatch(result.stderr, /Duplicate schema index/);
});

test('startup failure logs the cause, disconnects, and exits unsuccessfully', () => {
  const result = run(`require('./server');`, { TEST_FAIL_STARTUP: '1' });
  assert.ifError(result.error);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /Backend startup failed: index migration failed/);
  assert.match(result.stdout, /Database disconnected/);
  assert.doesNotMatch(result.stdout, /Server running/);
  assert.doesNotMatch(result.stderr, /UnhandledPromiseRejection|Duplicate schema index/);
});
