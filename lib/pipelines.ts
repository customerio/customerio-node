import { randomUUID } from 'crypto';
import Request from './request';
import type { RequestDefaults, RetryOptions } from './request';
import { Region, RegionUS } from './regions';
import { isEmpty, MissingParamError, parseKey, regionName, requireHttps } from './utils';
import { version } from './version';
import type {
  AliasPayload,
  BatchItem,
  GroupPayload,
  IdentifyPayload,
  PagePayload,
  PipelinesCommon,
  PipelinesContext,
  ScreenPayload,
  TrackPayload,
} from './pipelines/payloads';

// The fields the identity checks read. Typed loosely so the same rule set
// covers a single call's payload and a batch item of any `type`.
type CheckedFields = {
  userId?: string | number;
  anonymousId?: string | number;
  groupId?: string | number;
  event?: string;
  previousId?: string | number;
};

// `prefix` names the batch item (`items[2].`) and is empty for a single call.
type Check = (payload: CheckedFields | undefined, prefix?: string) => void;

// identify, page and screen: a person id.
const checkPerson: Check = (payload, prefix = '') => {
  if (isEmpty(payload?.userId) && isEmpty(payload?.anonymousId)) {
    throw new MissingParamError(`${prefix}userId or anonymousId`);
  }
};

// track: a person id or a group id, and an event name.
const checkTrack: Check = (payload, prefix = '') => {
  if (isEmpty(payload?.userId) && isEmpty(payload?.anonymousId) && isEmpty(payload?.groupId)) {
    throw new MissingParamError(`${prefix}userId, anonymousId or groupId`);
  }
  if (isEmpty(payload?.event)) {
    throw new MissingParamError(`${prefix}event`);
  }
};

// group: a group id.
const checkGroup: Check = (payload, prefix = '') => {
  if (isEmpty(payload?.groupId)) {
    throw new MissingParamError(`${prefix}groupId`);
  }
};

// alias: a person id and the previous id it merges.
const checkAlias: Check = (payload, prefix = '') => {
  checkPerson(payload, prefix);
  if (isEmpty(payload?.previousId)) {
    throw new MissingParamError(`${prefix}previousId`);
  }
};

// A batch item gets the check of the call its `type` names.
const batchChecks = new Map<string, Check>([
  ['identify', checkPerson],
  ['track', checkTrack],
  ['page', checkPerson],
  ['screen', checkPerson],
  ['group', checkGroup],
  ['alias', checkAlias],
]);

export type PipelinesDefaults = RequestDefaults & {
  region: Region;
  /**
   * Overrides the region-derived host. Useful for testing against a proxy. Must
   * use `https://` with an API key, since the key is sent with every request.
   */
  url?: string;
  /**
   * When `true`, sends `X-Strict-Mode: 1` on every request. Strict mode asks
   * the Pipelines API to validate payloads and return proper HTTP error codes
   * instead of accepting and silently dropping malformed events.
   */
  strictMode?: boolean;
  /**
   * Default `context` values merged under every outgoing payload. Per-call
   * `context` always wins on key conflicts. Useful for setting things like
   * `ip` or `locale` once per client instance.
   */
  defaultContext?: PipelinesContext;
  /**
   * Per-request retry policy. Merged over the SDK defaults (3 retries with
   * exponential backoff). Pass `{ maxRetries: 0 }` to opt out entirely.
   */
  retry?: Partial<RetryOptions>;
};

/**
 * Client for the Customer.io Pipelines (Data Pipelines) API.
 *
 * Authenticates with a secret (`sk_…`) API key as a Bearer token, or with a
 * Data Pipelines source write key. Use this client to send
 * Segment-compatible identify/track/page/screen/group/alias events, one at a
 * time or batched. Payloads use camelCase (`userId`, `anonymousId`, `groupId`,
 * `previousId`), matching the Pipelines wire format.
 *
 * `messageId`, `timestamp`, and `context.library` are auto-filled on every call
 * when you don't supply them (`timestamp` only when `originalTimestamp` is
 * absent too); per-call values always win.
 *
 * Every method rejects with a {@link CustomerIORequestError} when the API
 * returns a non-2xx status.
 *
 * @example
 * ```ts
 * import { PipelinesClient } from 'customerio-node';
 *
 * const cdp = new PipelinesClient(process.env.CIO_API_KEY);
 * await cdp.identify({ userId: '123', traits: { email: 'a@example.com' } });
 * await cdp.track({ userId: '123', event: 'Signed Up' });
 * ```
 */
export class PipelinesClient {
  writeKey: string;
  defaults: PipelinesDefaults;
  request: Request;
  pipelinesRoot: string;
  private readonly autoContext: PipelinesContext;

  /**
   * @param writeKey Your secret (`sk_…`) API key, or your legacy Data Pipelines
   *   source write key (Data Pipelines -> Sources).
   * @param defaults Optional overrides. Use `region` to select {@link RegionUS} or
   *   {@link RegionEU} (with an API key, the region is determined by the key provided),
   *   `url` to point at a custom host, `strictMode` to have the API
   *   validate payloads and return real HTTP errors, or `defaultContext` to merge a
   *   base `context` under every call. Accepts any fetch {@link RequestDefaults} field too
   *   (e.g. `timeout`, or `dispatcher` for proxies / custom TLS / keep-alive).
   * @throws {MissingParamError} If `writeKey` is empty.
   * @throws {Error} If `region` is provided and is not a {@link Region} instance, or
   *   doesn't match the region of the API key provided, or if an API key is used with
   *   a `url` (or a custom region's `pipelinesUrl`) that isn't an `https://` URL.
   */
  constructor(writeKey: string, defaults: Partial<PipelinesDefaults> = {}) {
    if (isEmpty(writeKey)) {
      throw new MissingParamError('writeKey');
    }
    // Trim whitespace to ensure we properly identify whether it's an API key or write key.
    writeKey = writeKey.trim();
    if (defaults.region && !(defaults.region instanceof Region)) {
      throw new Error('region must be one of Regions.US or Regions.EU');
    }
    // The region is determined by the API key provided (`sk_eu_…` is EU). Write keys default to the US.
    const key = parseKey(writeKey);
    if (key) {
      requireHttps('url', defaults.url);
      // A custom Region carries its own URLs, and the key goes out to them too.
      requireHttps('region pipelinesUrl', defaults.region?.pipelinesUrl);

      const given = defaults.region && regionName(defaults.region);
      const expected = regionName(key.region);
      // The other region's host answers 200 and drops the events, so a conflicting region can only fail.
      if (given && given !== expected) {
        throw new Error(`region ${given} does not match the ${expected} region of this key`);
      }
    }

    this.writeKey = writeKey;
    // Strict mode rides into `defaults.headers` so the `CIORequest.options()`
    // passthrough delivers it on every request. Existing headers on the
    // incoming defaults are preserved.
    const headers = defaults.strictMode ? { ...(defaults.headers ?? {}), 'X-Strict-Mode': '1' } : defaults.headers;
    this.defaults = { ...defaults, headers, region: defaults.region || key?.region || RegionUS };

    // Public (`pk_`) and secret (`sk_`) API keys go as a Bearer token.
    //
    // Write keys authenticate with HTTP Basic where the write key is
    // the username and the password is blank. The existing `CIORequest`
    // BasicAuth helper builds `${siteid}:${apikey}` — we map the write key
    // into `siteid` and leave `apikey` empty so the encoded credential is
    // exactly `base64(writeKey:)`. The field names are an internal artifact
    // and never leak through to the public API.
    //
    // Strip the SDK-only keys; the remainder (the computed `headers`, plus any
    // `dispatcher`/`keepalive`/`timeout`/retry the caller supplied) is fetch
    // init for the transport.
    const {
      region: _region,
      url: _url,
      strictMode: _strictMode,
      defaultContext: _defaultContext,
      ...requestDefaults
    } = this.defaults;
    this.request = key
      ? new Request(writeKey, requestDefaults)
      : new Request({ siteid: writeKey, apikey: '' }, requestDefaults);

    this.pipelinesRoot = this.defaults.url ? this.defaults.url : this.defaults.region.pipelinesUrl;

    this.autoContext = {
      ...(this.defaults.defaultContext ?? {}),
      library: { name: 'customerio-node', version },
    };
  }

  /**
   * Identify a person, creating or updating their traits.
   *
   * @param payload Identify payload. Must include `userId` or `anonymousId`;
   *   `traits` carries the person's attributes.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If neither `userId` nor `anonymousId` is present.
   */
  identify(payload: IdentifyPayload) {
    checkPerson(payload);
    return this.request.post(`${this.pipelinesRoot}/identify`, this.envelope(payload));
  }

  /**
   * Record an event for a person or a group.
   *
   * @param payload Track payload. Must include a non-empty `event` name and at
   *   least one of `userId`, `anonymousId` or `groupId`; `properties` carries
   *   event attributes.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If none of `userId`, `anonymousId` or `groupId`
   *   is present, or `event` is missing.
   */
  track(payload: TrackPayload) {
    checkTrack(payload);
    return this.request.post(`${this.pipelinesRoot}/track`, this.envelope(payload));
  }

  /**
   * Record a page view (web) for a person.
   *
   * @param payload Page payload. Must include `userId` or `anonymousId`;
   *   optional `name`, `category`, and `properties`.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If neither `userId` nor `anonymousId` is present.
   */
  page(payload: PagePayload) {
    checkPerson(payload);
    return this.request.post(`${this.pipelinesRoot}/page`, this.envelope(payload));
  }

  /**
   * Record a screen view (mobile) for a person.
   *
   * @param payload Screen payload. Must include `userId` or `anonymousId`;
   *   optional `name`, `category`, and `properties`.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If neither `userId` nor `anonymousId` is present.
   */
  screen(payload: ScreenPayload) {
    checkPerson(payload);
    return this.request.post(`${this.pipelinesRoot}/screen`, this.envelope(payload));
  }

  /**
   * Create or update a group (e.g. an account or organization), optionally
   * associating a person with it.
   *
   * @param payload Group payload. Must include a non-empty `groupId`; `traits`
   *   carries group attributes. Add `userId` or `anonymousId` to associate a
   *   person with the group; without one, the call only creates or updates the group.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `groupId` is missing.
   */
  group(payload: GroupPayload) {
    checkGroup(payload);
    return this.request.post(`${this.pipelinesRoot}/group`, this.envelope(payload));
  }

  /**
   * Merge two identities by aliasing a previous id to a user id or an
   * anonymous id.
   *
   * @param payload Alias payload. Must include `previousId` and one of `userId`
   *   or `anonymousId`.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If neither `userId` nor `anonymousId` is
   *   present, or `previousId` is missing.
   */
  alias(payload: AliasPayload) {
    checkAlias(payload);
    return this.request.post(`${this.pipelinesRoot}/alias`, this.envelope(payload));
  }

  /**
   * Send multiple events in a single request. Each item carries a `type`
   * discriminator (`identify`, `track`, `page`, `screen`, `group`, or `alias`)
   * and is enveloped (auto-filled `messageId`/`timestamp`/`context`) individually.
   *
   * Every item is checked before anything is sent, with the same rules as the
   * call its `type` names (e.g. a `group` item needs `groupId`). The error names
   * the item: `items[2].groupId is required`.
   *
   * @param items A non-empty array of {@link BatchItem} entries.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `items` is not a non-empty array, an item has
   *   no `type`, or an item is missing a field its call requires.
   * @throws {Error} If an item's `type` is not one of the six above.
   */
  batch(items: BatchItem[]) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new MissingParamError('items');
    }
    items.forEach((item, index) => {
      const prefix = `items[${index}].`;
      if (isEmpty(item?.type)) {
        throw new MissingParamError(`${prefix}type`);
      }
      const check = batchChecks.get(item.type);
      if (!check) {
        throw new Error(`${prefix}type must be one of identify, track, page, screen, group or alias`);
      }
      check(item, prefix);
    });
    const batch = items.map((item) => ({ ...this.envelope(item), type: item.type }));
    return this.request.post(`${this.pipelinesRoot}/batch`, { batch });
  }

  // Auto-fills `messageId`, `timestamp`, and `context.library` when the caller
  // hasn't supplied them (`timestamp` only when `originalTimestamp` is absent
  // too). Per-call values always win over the auto-fill and over
  // `defaultContext`.
  private envelope<T extends PipelinesCommon>(payload: T): T {
    const merged: PipelinesContext = {
      ...this.autoContext,
      ...(payload.context ?? {}),
    };
    // `context.library` is a sub-object — preserve per-call override
    // explicitly so a partial `context: { ip: '...' }` doesn't drop the
    // auto-filled library identifier.
    merged.library = payload.context?.library ?? this.autoContext.library;

    return {
      ...payload,
      messageId: payload.messageId ?? randomUUID(),
      // A caller's `originalTimestamp` skips the `timestamp` auto-fill: Pipelines
      // stores a sent `timestamp` over `originalTimestamp`. `undefined` is
      // dropped when the body is serialized.
      timestamp: payload.timestamp ?? (payload.originalTimestamp == null ? new Date().toISOString() : undefined),
      context: merged,
    };
  }
}

export type {
  AliasPayload,
  BatchItem,
  GroupPayload,
  IdentifyPayload,
  PagePayload,
  PipelinesCommon,
  PipelinesContext,
  ScreenPayload,
  TrackPayload,
} from './pipelines/payloads';
