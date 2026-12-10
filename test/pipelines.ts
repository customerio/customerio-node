import type { TestFn } from 'ava';
import avaTest from 'ava';
import sinon from 'sinon';
import { PipelinesClient } from '../lib/pipelines';
import { Region, RegionUS, RegionEU } from '../lib/regions';
import { version } from '../lib/version';
import type { AliasPayload, BatchItem, GroupPayload, TrackPayload } from '../lib/pipelines/payloads';

type TestContext = { client: PipelinesClient };

const test = avaTest as TestFn<TestContext>;

const WRITE_KEY = 'wk-abc-123';
const ISO_TIMESTAMP_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

test.beforeEach((t) => {
  t.context.client = new PipelinesClient(WRITE_KEY);
});

// -----------------------------------------------------------------------------
// constructor
// -----------------------------------------------------------------------------

test('constructor sets necessary variables', (t) => {
  t.is(t.context.client.writeKey, WRITE_KEY);
  t.is(t.context.client.pipelinesRoot, 'https://cdp.customer.io/v1');
  t.truthy(t.context.client.request);
});

test('constructor sets correct URL for RegionUS', (t) => {
  const client = new PipelinesClient(WRITE_KEY, { region: RegionUS });
  t.is(client.pipelinesRoot, 'https://cdp.customer.io/v1');
});

test('constructor sets correct URL for RegionEU', (t) => {
  const client = new PipelinesClient(WRITE_KEY, { region: RegionEU });
  t.is(client.pipelinesRoot, 'https://cdp-eu.customer.io/v1');
});

test('constructor honors a custom url override', (t) => {
  const client = new PipelinesClient(WRITE_KEY, { url: 'https://cdp.example.com/v1' });
  t.is(client.pipelinesRoot, 'https://cdp.example.com/v1');
});

test('constructor uses Basic auth with the write key as username and a blank password', (t) => {
  // Basic auth wire format: base64("<writeKey>:")
  const expected = `Basic ${Buffer.from(`${WRITE_KEY}:`, 'utf8').toString('base64')}`;
  t.is(t.context.client.request.auth, expected);
});

test('constructor uses Bearer auth with a public or secret API key', (t) => {
  t.is(new PipelinesClient('pk_us_abc123').request.auth, 'Bearer pk_us_abc123');
  t.is(new PipelinesClient('sk_us_abc123').request.auth, 'Bearer sk_us_abc123');
});

test('constructor determines the region by the API key provided', (t) => {
  t.is(new PipelinesClient('sk_eu_abc123').pipelinesRoot, 'https://cdp-eu.customer.io/v1');
  t.is(new PipelinesClient('pk_eu_abc123', { region: RegionEU }).pipelinesRoot, 'https://cdp-eu.customer.io/v1');
});

test("constructor throws when region doesn't match the API key's region", (t) => {
  t.throws(() => new PipelinesClient('sk_eu_abc123', { region: RegionUS }), {
    message: 'region us does not match the eu region of this key',
  });
  t.throws(() => new PipelinesClient('pk_us_abc123', { region: RegionEU }), {
    message: 'region eu does not match the us region of this key',
  });
});

test('constructor trims whitespace around an API key before detecting its prefix and region', (t) => {
  const client = new PipelinesClient('  sk_eu_abc123\n');
  t.is(client.request.auth, 'Bearer sk_eu_abc123');
  t.is(client.pipelinesRoot, 'https://cdp-eu.customer.io/v1');
});

test('constructor requires https URLs with an API key', (t) => {
  t.throws(() => new PipelinesClient('sk_us_abc123', { url: 'http://cdp.test/v1' }), {
    message: 'url must start with https://',
  });
  t.throws(() => new PipelinesClient('pk_us_abc123', { url: 'not a url' }), { message: 'url must be a valid URL' });
  t.throws(
    () =>
      new PipelinesClient('sk_us_abc123', {
        region: new Region('https://track.test', 'https://api.test', 'http://cdp.test'),
      }),
    { message: 'region pipelinesUrl must start with https://' },
  );
  t.is(new PipelinesClient('sk_us_abc123', { url: 'https://cdp.test/v1' }).pipelinesRoot, 'https://cdp.test/v1');
});

test('constructor throws when writeKey is missing', (t) => {
  t.throws(() => new PipelinesClient(''), { message: 'writeKey is required' });
});

test('constructor throws on an invalid region', (t) => {
  t.throws(() => new PipelinesClient(WRITE_KEY, { region: 'au' } as any), {
    message: 'region must be one of Regions.US or Regions.EU',
  });
});

test('constructor adds X-Strict-Mode: 1 to defaults.headers when strictMode is true', (t) => {
  const client = new PipelinesClient(WRITE_KEY, { strictMode: true });
  t.is((client.defaults.headers as Record<string, string>)['X-Strict-Mode'], '1');
});

test('constructor preserves caller-supplied headers when adding X-Strict-Mode', (t) => {
  const client = new PipelinesClient(WRITE_KEY, {
    strictMode: true,
    headers: { 'X-Custom': 'yes' },
  });
  const headers = client.defaults.headers as Record<string, string>;
  t.is(headers['X-Strict-Mode'], '1');
  t.is(headers['X-Custom'], 'yes');
});

test('constructor omits X-Strict-Mode when strictMode is not set', (t) => {
  const headers = (t.context.client.defaults.headers ?? {}) as Record<string, string>;
  t.false('X-Strict-Mode' in headers);
});

// -----------------------------------------------------------------------------
// envelope auto-fill
// -----------------------------------------------------------------------------

test('#identify auto-fills messageId, timestamp, and context.library', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.identify({ userId: 'u1', traits: { plan: 'pro' } });

  const [url, body] = post.firstCall.args as [string, any];
  t.is(url, 'https://cdp.customer.io/v1/identify');
  t.regex(body.messageId, UUID_RE);
  t.regex(body.timestamp, ISO_TIMESTAMP_RE);
  t.deepEqual(body.context.library, { name: 'customerio-node', version });
  t.is(body.userId, 'u1');
  t.deepEqual(body.traits, { plan: 'pro' });
});

test('#identify preserves caller-supplied messageId, timestamp, and context.library', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.identify({
    userId: 'u1',
    messageId: 'caller-msg-id',
    timestamp: '2024-01-01T00:00:00.000Z',
    context: { library: { name: 'my-app', version: '9.9.9' } },
  });

  const [, body] = post.firstCall.args as [string, any];
  t.is(body.messageId, 'caller-msg-id');
  t.is(body.timestamp, '2024-01-01T00:00:00.000Z');
  t.deepEqual(body.context.library, { name: 'my-app', version: '9.9.9' });
});

test('defaultContext from defaults merges under per-call context', (t) => {
  const client = new PipelinesClient(WRITE_KEY, {
    defaultContext: { ip: '10.0.0.1', locale: 'en-US' },
  });
  const post = sinon.stub(client.request, 'post');

  client.identify({ userId: 'u1', context: { locale: 'fr-FR' } });
  const [, body] = post.firstCall.args as [string, any];

  t.is(body.context.ip, '10.0.0.1', 'defaultContext.ip flows through');
  t.is(body.context.locale, 'fr-FR', 'per-call context wins on conflict');
  // The auto-filled library identifier is preserved even when the caller
  // supplies a partial context that does not mention it.
  t.deepEqual(body.context.library, { name: 'customerio-node', version });
});

test('every call sends caller-supplied sentAt and originalTimestamp unchanged', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const times = { sentAt: '2024-01-01T00:00:02.000Z', originalTimestamp: '2024-01-01T00:00:01.000Z' };
  const client = t.context.client;

  client.identify({ userId: 'u1', ...times });
  client.track({ userId: 'u1', event: 'Signed Up', ...times });
  client.page({ anonymousId: 'a1', name: 'Home', ...times });
  client.screen({ userId: 'u1', name: 'Settings', ...times });
  client.group({ userId: 'u1', groupId: 'g1', ...times });
  client.alias({ userId: 'u1', previousId: 'p1', ...times });

  t.is(post.callCount, 6);
  for (const call of post.getCalls()) {
    const [url, body] = call.args as [string, any];
    t.is(body.sentAt, times.sentAt, `${url} keeps sentAt`);
    t.is(body.originalTimestamp, times.originalTimestamp, `${url} keeps originalTimestamp`);
    t.is(body.timestamp, undefined, `${url} skips the timestamp auto-fill`);
  }
});

test('originalTimestamp alone skips the timestamp auto-fill', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.track({ userId: 'u1', event: 'Signed Up', originalTimestamp: '2024-01-01T00:00:01.000Z' });

  const [, body] = post.firstCall.args as [string, any];
  t.is(body.originalTimestamp, '2024-01-01T00:00:01.000Z');
  t.is(body.timestamp, undefined);
  t.false('timestamp' in JSON.parse(JSON.stringify(body)), 'no timestamp on the wire');
  t.regex(body.messageId, UUID_RE);
});

test('caller-supplied timestamp is sent alongside originalTimestamp', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.track({
    userId: 'u1',
    event: 'Signed Up',
    timestamp: '2024-01-01T00:00:00.000Z',
    originalTimestamp: '2024-01-01T00:00:01.000Z',
  });

  const [, body] = post.firstCall.args as [string, any];
  t.is(body.timestamp, '2024-01-01T00:00:00.000Z');
  t.is(body.originalTimestamp, '2024-01-01T00:00:01.000Z');
});

test('sentAt alone keeps the timestamp auto-fill', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.track({ userId: 'u1', event: 'Signed Up', sentAt: '2024-01-01T00:00:02.000Z' });

  const [, body] = post.firstCall.args as [string, any];
  t.is(body.sentAt, '2024-01-01T00:00:02.000Z');
  t.regex(body.timestamp, ISO_TIMESTAMP_RE);
});

test('sentAt and originalTimestamp are not auto-filled when omitted', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.track({ userId: 'u1', event: 'Signed Up' });

  const [, body] = post.firstCall.args as [string, any];
  t.false('sentAt' in body);
  t.false('originalTimestamp' in body);
});

test('#batch sends each item its own sentAt and originalTimestamp unchanged', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const items: BatchItem[] = [
    {
      type: 'identify',
      userId: 'u1',
      sentAt: '2024-01-01T00:00:02.000Z',
      originalTimestamp: '2024-01-01T00:00:01.000Z',
    },
    { type: 'track', userId: 'u1', event: 'Signed Up' },
  ];

  t.context.client.batch(items);

  const [, body] = post.firstCall.args as [string, any];
  t.is(body.batch[0].sentAt, '2024-01-01T00:00:02.000Z');
  t.is(body.batch[0].originalTimestamp, '2024-01-01T00:00:01.000Z');
  t.is(body.batch[0].timestamp, undefined, 'item with originalTimestamp skips the timestamp auto-fill');
  t.false('sentAt' in body.batch[1]);
  t.false('originalTimestamp' in body.batch[1]);
  t.regex(body.batch[1].timestamp, ISO_TIMESTAMP_RE, 'item without originalTimestamp still gets an auto timestamp');
});

// -----------------------------------------------------------------------------
// method routing + validation
// -----------------------------------------------------------------------------

test('#identify validates userId or anonymousId is required', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.identify({} as any), { message: 'userId or anonymousId is required' });
});

test('#identify accepts anonymousId-only payloads', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.identify({ anonymousId: 'anon-1' });
  t.is(post.firstCall.args[0], 'https://cdp.customer.io/v1/identify');
  t.is((post.firstCall.args[1] as any).anonymousId, 'anon-1');
});

test('#track validates userId, anonymousId or groupId is required', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.track({ event: 'Signed Up' } as any), {
    message: 'userId, anonymousId or groupId is required',
  });
  t.false(post.called);
});

test('#track accepts groupId in place of a person id', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.track({ groupId: 'g1', event: 'Plan Changed' });

  const [url, body] = post.firstCall.args as [string, any];
  t.is(url, 'https://cdp.customer.io/v1/track');
  t.is(body.groupId, 'g1');
  t.is(body.event, 'Plan Changed');
});

test('TrackPayload types a groupId-only call and still requires an identifier', (t) => {
  const groupOnly: TrackPayload = { groupId: 'g1', event: 'Plan Changed' };
  const groupOnlyItem: BatchItem = { type: 'track', groupId: 'g1', event: 'Plan Changed' };
  const personAndGroup: TrackPayload = { userId: 'u1', groupId: 'g1', event: 'Plan Changed' };

  // @ts-expect-error a track payload needs userId, anonymousId or groupId
  const noIdentifier: TrackPayload = { event: 'Plan Changed' };
  // @ts-expect-error so does a track batch item
  const noIdentifierItem: BatchItem = { type: 'track', event: 'Plan Changed' };
  // @ts-expect-error identify items still need a person id
  const groupOnlyIdentify: BatchItem = { type: 'identify', groupId: 'g1' };

  t.is(groupOnly.groupId, 'g1');
  const groupIdOf = (payload: TrackPayload) => payload.groupId;
  t.is(groupIdOf(personAndGroup), 'g1');
  t.is(groupIdOf({ userId: 'u1', event: 'Plan Changed' }), undefined);
  t.is(groupOnlyItem.type, 'track');
  t.is(personAndGroup.userId, 'u1');
  t.is([noIdentifier, noIdentifierItem, groupOnlyIdentify].length, 3);
});

test('#track validates event is required', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.track({ userId: 'u1' } as any), { message: 'event is required' });
});

test('#track posts to /track with the event payload', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.track({ userId: 'u1', event: 'Signed Up', properties: { plan: 'pro' } });

  const [url, body] = post.firstCall.args as [string, any];
  t.is(url, 'https://cdp.customer.io/v1/track');
  t.is(body.event, 'Signed Up');
  t.deepEqual(body.properties, { plan: 'pro' });
});

test('#page validates userId or anonymousId is required', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.page({} as any), { message: 'userId or anonymousId is required' });
});

test('#page posts to /page', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.page({ userId: 'u1', name: 'Home', properties: { path: '/' } });
  t.is(post.firstCall.args[0], 'https://cdp.customer.io/v1/page');
});

test('#screen validates userId or anonymousId is required', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.screen({} as any), { message: 'userId or anonymousId is required' });
});

test('#screen posts to /screen', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.screen({ userId: 'u1', name: 'Settings' });
  t.is(post.firstCall.args[0], 'https://cdp.customer.io/v1/screen');
});

test('#group accepts groupId-only payloads', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.group({ groupId: 'g1', traits: { plan: 'enterprise' } } as unknown as GroupPayload);

  const [url, body] = post.firstCall.args as [string, any];
  t.is(url, 'https://cdp.customer.io/v1/group');
  t.is(body.groupId, 'g1');
  t.false('userId' in body);
  t.false('anonymousId' in body);
});

test('#group validates groupId is required', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.group({ userId: 'u1' } as any), { message: 'groupId is required' });
});

test('#group posts to /group with the groupId and traits', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.group({ userId: 'u1', groupId: 'g1', traits: { plan: 'enterprise' } });

  const [url, body] = post.firstCall.args as [string, any];
  t.is(url, 'https://cdp.customer.io/v1/group');
  t.is(body.groupId, 'g1');
  t.deepEqual(body.traits, { plan: 'enterprise' });
});

test('#alias validates userId or anonymousId is required', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.alias({ previousId: 'p1' } as any), {
    message: 'userId or anonymousId is required',
  });
  t.false(post.called);
});

test('#alias accepts anonymousId in place of userId', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.alias({ anonymousId: 'anon-1', previousId: 'p1' } as unknown as AliasPayload);

  const [url, body] = post.firstCall.args as [string, any];
  t.is(url, 'https://cdp.customer.io/v1/alias');
  t.is(body.anonymousId, 'anon-1');
  t.is(body.previousId, 'p1');
});

test('#alias validates previousId is required', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.alias({ userId: 'u1' } as any), { message: 'previousId is required' });
});

test('#alias posts to /alias', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.alias({ userId: 'u1', previousId: 'p1' });

  const [url, body] = post.firstCall.args as [string, any];
  t.is(url, 'https://cdp.customer.io/v1/alias');
  t.is(body.userId, 'u1');
  t.is(body.previousId, 'p1');
});

// -----------------------------------------------------------------------------
// batch
// -----------------------------------------------------------------------------

test('#batch throws when items is empty', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.batch([]), { message: 'items is required' });
});

test('#batch throws when items is not an array', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.batch({} as any), { message: 'items is required' });
});

test('#batch posts to /batch, envelopes every item, and preserves the type discriminator', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const items: BatchItem[] = [
    { type: 'identify', userId: 'u1', traits: { plan: 'pro' } },
    { type: 'track', userId: 'u1', event: 'Signed Up' },
    { type: 'alias', userId: 'u1', previousId: 'p1' },
  ];

  t.context.client.batch(items);

  const [url, body] = post.firstCall.args as [string, any];
  t.is(url, 'https://cdp.customer.io/v1/batch');
  t.is(body.batch.length, 3);

  for (const [i, entry] of body.batch.entries()) {
    t.is(entry.type, items[i].type, `item ${i} preserves its type discriminator`);
    t.regex(entry.messageId, UUID_RE, `item ${i} got an auto messageId`);
    t.regex(entry.timestamp, ISO_TIMESTAMP_RE, `item ${i} got an auto timestamp`);
    t.deepEqual(entry.context.library, { name: 'customerio-node', version });
  }
});

test('#batch accepts the identity shapes the single calls accept', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const items = [
    { type: 'alias', anonymousId: 'anon-1', previousId: 'p1' },
    { type: 'group', groupId: 'g1' },
    { type: 'track', groupId: 'g1', event: 'Plan Changed' },
  ] as unknown as BatchItem[];

  t.context.client.batch(items);

  const [, body] = post.firstCall.args as [string, any];
  t.deepEqual(
    body.batch.map((entry: any) => entry.type),
    ['alias', 'group', 'track'],
  );
});

const batchRefusals: Array<[string, unknown[], string]> = [
  ['an item with no type', [{ userId: 'u1', event: 'X' }], 'items[0].type is required'],
  ['an item that is not an object', [null], 'items[0].type is required'],
  [
    'an identify item with no person id',
    [{ type: 'identify', traits: {} }],
    'items[0].userId or anonymousId is required',
  ],
  [
    'a track item with no person or group id',
    [
      { type: 'identify', userId: 'u1' },
      { type: 'track', event: 'X' },
    ],
    'items[1].userId, anonymousId or groupId is required',
  ],
  ['a track item with no event', [{ type: 'track', groupId: 'g1' }], 'items[0].event is required'],
  ['a page item with no person id', [{ type: 'page', name: 'Home' }], 'items[0].userId or anonymousId is required'],
  ['a screen item with no person id', [{ type: 'screen', name: 'Home' }], 'items[0].userId or anonymousId is required'],
  [
    'a group item with no groupId',
    [
      { type: 'track', userId: 'u1', event: 'X' },
      { type: 'identify', userId: 'u1' },
      { type: 'group', userId: 'u1' },
    ],
    'items[2].groupId is required',
  ],
  [
    'an alias item with no person id',
    [{ type: 'alias', previousId: 'p1' }],
    'items[0].userId or anonymousId is required',
  ],
  ['an alias item with no previousId', [{ type: 'alias', anonymousId: 'anon-1' }], 'items[0].previousId is required'],
];

for (const [name, items, message] of batchRefusals) {
  test(`#batch refuses ${name} before sending, naming the item`, (t) => {
    const post = sinon.stub(t.context.client.request, 'post');
    t.throws(() => t.context.client.batch(items as BatchItem[]), { message });
    t.false(post.called);
  });
}

test('#batch refuses an item with another type before sending, naming the item', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  for (const type of ['record', 'Track']) {
    t.throws(
      () =>
        t.context.client.batch([
          { type: 'identify', userId: 'u1' },
          { type, userId: 'u1', event: 'X' },
        ] as unknown as BatchItem[]),
      { message: 'items[1].type must be one of identify, track, page, screen, group or alias' },
    );
  }
  t.false(post.called);
});

test('#batch routes EU traffic to the EU host', (t) => {
  const client = new PipelinesClient(WRITE_KEY, { region: RegionEU });
  const post = sinon.stub(client.request, 'post');
  client.batch([{ type: 'track', userId: 'u1', event: 'X' }]);
  t.is(post.firstCall.args[0], 'https://cdp-eu.customer.io/v1/batch');
});

// -----------------------------------------------------------------------------
// retry idempotency
// -----------------------------------------------------------------------------

const mockResponse = (status: number, body: string) =>
  ({
    status,
    ok: status >= 200 && status < 300,
    headers: new Headers({}),
    text: async () => body,
  }) as unknown as Response;

test.serial('retries reuse the same auto-filled messageId and timestamp across attempts', async (t) => {
  const fetchStub = sinon.stub(global, 'fetch');
  t.teardown(() => sinon.restore());
  // The envelope (messageId, timestamp) is built once in `identify()` before
  // the request, so the retry loop must replay the identical body — otherwise
  // a transient 500 would create two distinct events server-side.
  sinon.stub(t.context.client.request, 'sleep').resolves();

  fetchStub.onCall(0).resolves(mockResponse(500, JSON.stringify({})));
  fetchStub.onCall(1).resolves(mockResponse(200, JSON.stringify({})));

  await t.context.client.identify({ userId: 'u1', traits: { plan: 'pro' } });

  t.is(fetchStub.callCount, 2);
  const firstBody = JSON.parse((fetchStub.getCall(0).args[1] as RequestInit).body as string);
  const secondBody = JSON.parse((fetchStub.getCall(1).args[1] as RequestInit).body as string);
  t.regex(firstBody.messageId, UUID_RE);
  t.is(firstBody.messageId, secondBody.messageId);
  t.is(firstBody.timestamp, secondBody.timestamp);
});
