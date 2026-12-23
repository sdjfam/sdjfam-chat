const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

function harness(spawnError = null) {
  const command = new EventEmitter();

  command.stdout = new EventEmitter();
  command.stderr = new EventEmitter();

  let resolveSpawn;
  let killed = 0;
  let spawnCount = 0;
  let argumentsUsed;

  command.spawn = () => {
    spawnCount++;

    if (spawnCount === 1 && spawnError) {
      return Promise.reject(spawnError);
    }

    return new Promise(resolve => {
      resolveSpawn = resolve;
    });
  };

  const effects = [];
  const records = [];
  const alerts = [];
  const messages = [];

  function load(file) {
    const source = fs.readFileSync(file, 'utf8');

    const js = esbuild.transformSync(source, {
      loader: path.extname(file) === '.tsx' ? 'tsx' : 'ts',
      format: 'cjs',
      target: 'es2020',
      jsx: 'automatic',
      sourcemap: 'inline',
    }).code;

    const module = { exports: {} };

    function req(id) {
      if (id === 'react') {
        return {
          useEffect: fn => effects.push(fn),
          useRef: value => ({ current: value }),
          useState: value => [value, () => {}],
        };
      }

      if (id === '@tauri-apps/plugin-shell') {
        return {
          Command: {
            sidecar: (...args) => {
              argumentsUsed = args;
              return command;
            },
            create: (...args) => {
              argumentsUsed = args;
              return command;
            },
          },
        };
      }

      if (id.endsWith('/usePlatformLiveStats')) {
        return {
          usePlatformLiveStats: () => ({
            stats: {},
            recordStats: event => records.push(event),
            disconnectStats: () => {},
          }),
        };
      }

      if (id.endsWith('/diagnostics')) {
        return new Proxy({}, {
          get: () => () => {},
        });
      }

      if (id.startsWith('.')) {
        const base = path.resolve(path.dirname(file), id);
        const tsFile = base + '.ts';
        const tsxFile = base + '.tsx';

        if (fs.existsSync(tsFile)) {
          return load(tsFile);
        }

        if (fs.existsSync(tsxFile)) {
          return load(tsxFile);
        }

        throw new Error(`Module not found: ${id} (from ${file})`);
      }

      return require(id);
    }

    new Function(
      'require',
      'module',
      'exports',
      js
    )(req, module, module.exports);

    return module.exports;
  }

  const hook = load(
    path.resolve(__dirname, '../src/platforms/tiktok/useTikTok.ts')
  ).useTikTok({
    receiveEvent: event => alerts.push(event),
    setMessages: fn =>
      messages.splice(0, messages.length, ...fn(messages)),
  });

  const cleanup = effects[0]();

  return {
    command,
    hook,
    records,
    alerts,
    messages,
    cleanup,

    emit: payload =>
      command.stdout.emit('data', JSON.stringify(payload)),

    ready: async () => {
      resolveSpawn({
        kill: async () => {
          killed++;
        },
      });

      await Promise.resolve();
    },

    get killed() {
      return killed;
    },

    get spawnCount() {
      return spawnCount;
    },

    get argumentsUsed() {
      return argumentsUsed;
    },
  };
}

test('existing sidecar command serves chat, viewers, gifts and stats through one listener', async () => {
  const h = harness();

  await h.ready();

  assert.equal(h.argumentsUsed[0], 'binaries/tiktok-chat-helper');
  assert.equal(h.argumentsUsed[1].length, 1);
  assert.equal(h.spawnCount, 1);
  assert.equal(h.command.stdout.listenerCount('data'), 1);

  const envelope = {
    platform: 'tiktok',
    schemaVersion: 1,
    roomId: 'room',
    receivedAt: 1,
  };

  h.emit({ ...envelope, type: 'session', status: 'connected' });
  h.emit({ ...envelope, type: 'viewerCount', count: 47 });
  h.emit({ ...envelope, type: 'like', totalLikeCount: 100 });
  h.emit({ ...envelope, type: 'follow', userId: 'u' });
  h.emit({
    ...envelope,
    type: 'chat',
    message: 'hello',
    username: 'Viewer',
  });

  h.emit({
    ...envelope,
    type: 'gift',
    giftName: 'Rose',
    repeatCount: 5,
    giftType: 1,
    repeatEnd: true,
    eventId: 'gift-streak',
    diamondCount: 1,
  });

  assert.equal(h.messages.length, 1);
  assert.equal(h.messages[0].message, 'hello');
  assert.equal(h.alerts.length, 1);
  assert.equal(h.alerts[0].id, 'gift-streak');

  assert.deepEqual(
    h.records.map(event => event.kind),
    ['session', 'viewers', 'likes', 'follow', 'chat', 'gift']
  );

  h.cleanup();

  assert.equal(h.killed, 1);
  assert.equal(h.command.stdout.eventNames().length, 0);
  assert.equal(h.command.stderr.eventNames().length, 0);
  assert.equal(h.command.eventNames().length, 0);
});

test('a sidecar spawn resolving after unmount is killed and cannot receive events', async () => {
  const h = harness();

  h.cleanup();
  await h.ready();

  assert.equal(h.killed, 1);
  assert.equal(h.hook.tiktokChildRef.current, null);
  assert.equal(h.command.stdout.listenerCount('data'), 0);
});

test('join uses the existing sidecar listener and event callback without changing chat or stats', async () => {
  const h = harness();

  await h.ready();

  h.emit({
    type: 'join',
    platform: 'tiktok',
    eventId: 'join1',
    roomId: 'room',
    userId: '42',
    uniqueId: 'viewer',
    username: 'Viewer Name',
  });

  assert.equal(h.alerts.length, 1);
  assert.equal(h.alerts[0].event_type, 'viewer_join');
  assert.equal(h.alerts[0].user.display_name, 'Viewer Name');
  assert.equal(h.messages.length, 0);
  assert.equal(h.records.length, 0);

  h.emit({
    type: 'join',
    platform: 'tiktok',
    eventId: 'invalid',
    username: {},
  });

  assert.equal(h.alerts.length, 1);

  h.cleanup();
});

test('active streak reaches event history but only final is eligible for Live Stats', async () => {
  const h = harness();

  await h.ready();

  const base = {
    type: 'gift',
    platform: 'tiktok',
    schemaVersion: 1,
    roomId: 'room',
    receivedAt: 1,
    eventId: 'stable-streak',
    userId: '42',
    username: 'Piet',
    giftName: 'Rose',
    giftType: 1,
    diamondCount: 1,
  };

  for (const repeatCount of [1, 2, 5, 10]) {
    h.emit({
      ...base,
      repeatCount,
      repeatEnd: false,
    });
  }

  h.emit({
    ...base,
    repeatCount: 10,
    repeatEnd: true,
  });

  assert.deepEqual(
    h.records.filter(Boolean).map(event => event.count),
    [10]
  );

  assert.deepEqual(
    h.alerts.map(event => event.metadata.repeat_count),
    [1, 2, 5, 10, 10]
  );

  assert.ok(
    h.alerts.every(
      event =>
        event.id === 'stable-streak' &&
        event.user.display_name === 'Piet'
    )
  );

  assert.equal(h.messages.length, 0);

  h.cleanup();
});

test('missing installed primary helper uses the scoped resource once with working event listeners', async () => {
  const h = harness(
    'The system cannot find the file specified. (os error 2)'
  );

  await new Promise(resolve => setImmediate(resolve));
  await h.ready();

  assert.equal(h.spawnCount, 2);
  assert.equal(h.argumentsUsed[0], 'tiktok-helper-resource');
  assert.equal(h.command.stdout.listenerCount('data'), 1);

  h.emit({
    type: 'chat',
    platform: 'tiktok',
    message: 'fallback chat',
    username: 'viewer',
  });

  assert.equal(h.messages.length, 1);

  h.cleanup();

  assert.equal(h.killed, 1);
});

test('other spawn failures do not trigger fallback or an uncontrolled retry', async () => {
  const h = harness('Access is denied. (os error 5)');

  await new Promise(resolve => setImmediate(resolve));

  assert.equal(h.spawnCount, 1);

  h.cleanup();
});