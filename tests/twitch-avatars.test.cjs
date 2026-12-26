
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript-legacy');

function harness() {
  const effects = [];
  const pending = [];
  const handlers = {};

  let messages = [];
  let disconnected = 0;

  const profiles = { current: new Map() };

  class Client {
    on(event, fn) {
      handlers[event] = fn;
    }

    connect() {
      return Promise.resolve();
    }

    disconnect() {
      disconnected++;
      return Promise.resolve();
    }
  }

  const mocks = {
    react: {
      useRef: value => ({ current: value }),
      useState: value => [value, () => {}],
      useEffect: fn => effects.push(fn),
      useCallback: fn => fn,
    },

    '@tauri-apps/api/core': {
      invoke: (name, args) => {
        assert.equal(name, 'twitch_user_profile');

        return new Promise((resolve, reject) => {
          pending.push({ args, resolve, reject });
        });
      },
    },

    '@tauri-apps/api/event': {
      listen: () => {
        throw new Error('EventSub is outside this isolated chat test');
      },
    },

    'tmi.js': { Client },

    '../../diagnostics': new Proxy(
      {},
      { get: () => () => {} }
    ),

    '../../stats/usePlatformLiveStats': {
      usePlatformLiveStats: () => ({
        stats: {},
        recordStats: () => {},
        disconnectStats: () => {},
      }),
    },

    '../../utils/normalizeViewerCount': {
      normalizeViewerCount: value => value,
    },

    './twitchStatsEvents': {
      toTwitchStatsEvent: () => null,
    },

    './config': {
      TWITCH_CLIENT_ID: 'fake-client',
      TWITCH_CHANNEL: 'test',
    },
  };

  const source = fs.readFileSync(
    path.resolve(__dirname, '../src/platforms/twitch/useTwitch.ts'),
    'utf8'
  );

  const js = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText;

  const module = { exports: {} };

  new Function('require', 'module', 'exports', js)(
    id => {
      if (id in mocks) return mocks[id];
      throw new Error(`Unexpected dependency: ${id}`);
    },
    module,
    module.exports
  );

  module.exports.useTwitch({
    chatUserProfilesRef: profiles,

    setMessages: update => {
      messages =
        typeof update === 'function'
          ? update(messages)
          : update;
    },
  });

  // Hook effect order:
  // 0: auth/viewer polling
  // 1: EventSub lifecycle
  // 2: Twitch chat client
  const cleanup = effects[2]();

  return {
    pending,
    profiles,
    cleanup,

    disconnected: () => disconnected,
    messages: () => messages,

    message: (id, userId, text) =>
      handlers.message(
        '#test',
        {
          id,
          'user-id': userId,
          'display-name': 'Viewer',
        },
        text,
        false
      ),
  };
}

const flush = () =>
  new Promise(resolve => setImmediate(resolve));

test(
  'avatar fetch is shared while pending, updates matching messages and is reused',
  async () => {
    const h = harness();

    h.message('one', '123', 'first');
    h.message('two', '123', 'second');

    assert.equal(h.pending.length, 1);
    assert.equal(h.messages().length, 2);

    assert.equal(h.pending[0].args.userId, '123');

    h.pending[0].resolve({
      id: '123',
      display_name: 'Viewer',
      profile_image_url: 'https://example.invalid/avatar.png',
    });

    await flush();

    assert.ok(
      h.messages().every(
        message =>
          message.avatarUrl ===
          'https://example.invalid/avatar.png'
      )
    );

    assert.equal(
      h.profiles.current.get('twitch:123').avatarUrl,
      'https://example.invalid/avatar.png'
    );

    h.message('three', '123', 'third');

    assert.equal(h.pending.length, 1);
    assert.equal(
      h.messages()[2].avatarUrl,
      'https://example.invalid/avatar.png'
    );

    h.cleanup();
    await flush();

    assert.equal(h.disconnected(), 1);
  }
);

test(
  'messages without a Twitch user ID remain visible without an API request',
  async () => {
    const h = harness();

    h.message('one', undefined, 'hello');

    assert.equal(h.pending.length, 0);
    assert.equal(h.messages().length, 1);
    assert.equal(h.messages()[0].message, 'hello');
    assert.equal(h.messages()[0].avatarUrl, null);

    h.cleanup();
    await flush();

    assert.equal(h.disconnected(), 1);
  }
);

test(
  'a failed profile request does not remove or block chat messages',
  async () => {
    const h = harness();

    h.message('one', '123', 'hello');

    assert.equal(h.pending.length, 1);
    assert.equal(h.messages().length, 1);

    const original = console.error;
    console.error = () => {};

    try {
      h.pending[0].reject(
        new Error('simulated failure')
      );

      await flush();
    } finally {
      console.error = original;
    }

    assert.equal(h.messages().length, 1);
    assert.equal(h.messages()[0].message, 'hello');
    assert.equal(h.messages()[0].avatarUrl, null);

    assert.equal(
      h.profiles.current.get('twitch:123').avatarUrl,
      null
    );

    h.cleanup();
    await flush();

    assert.equal(h.disconnected(), 1);
  }
);
