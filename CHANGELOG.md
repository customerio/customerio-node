# Changelog

All notable changes to this project will be documented in this file.

## [5.17.0](https://github.com/customerio/customerio-node/compare/v5.16.0...v5.17.0) (2026-12-31)


### Features

* **customers:** accept phone as an identifier type ([#332](https://github.com/customerio/customerio-node/issues/332)) ([130120b](https://github.com/customerio/customerio-node/commit/130120bf807f1d7d09fb51598eac9be7f6e80adf))
* **metrics:** accept web_push and live_notification as channel filters ([#333](https://github.com/customerio/customerio-node/issues/333)) ([41b53d2](https://github.com/customerio/customerio-node/commit/41b53d249cdcdd59715ddfd94409f265ec7366f5))

## [5.16.0](https://github.com/customerio/customerio-node/compare/v5.15.0...v5.16.0) (2026-12-29)


### Features

* **live_notifications:** accept cio_id as a live notification identifier ([#330](https://github.com/customerio/customerio-node/issues/330)) ([eecfaee](https://github.com/customerio/customerio-node/commit/eecfaeebf5d8225f266ea692073f759edada7c04))

## [5.15.0](https://github.com/customerio/customerio-node/compare/v5.14.0...v5.15.0) (2026-12-29)


### Features

* **live_notifications:** let a start or update say when the content goes out of date ([#327](https://github.com/customerio/customerio-node/issues/327)) ([75acd49](https://github.com/customerio/customerio-node/commit/75acd495df384d2fe41cb15ea898f7904f9cb7c5))
* **live_notifications:** let an end set when iOS removes the activity ([#326](https://github.com/customerio/customerio-node/issues/326)) ([9f8f889](https://github.com/customerio/customerio-node/commit/9f8f889761cf70e5dace854485ef57f11d893ac1))

## [5.14.0](https://github.com/customerio/customerio-node/compare/v5.13.2...v5.14.0) (2026-12-16)


### Features

* **newsletters:** activate a repeatable send ([#321](https://github.com/customerio/customerio-node/issues/321)) ([2763d6f](https://github.com/customerio/customerio-node/commit/2763d6fae4f0dbdc61535028ef8636a210045171))

## [5.13.2](https://github.com/customerio/customerio-node/compare/v5.13.1...v5.13.2) (2026-12-11)


### Bug Fixes

* check required fields before sending ([#318](https://github.com/customerio/customerio-node/issues/318)) ([4f89fbe](https://github.com/customerio/customerio-node/commit/4f89fbe2d8f1785ea49fef8a3c3e020356829ff6))

## [5.13.1](https://github.com/customerio/customerio-node/compare/v5.13.0...v5.13.1) (2026-12-10)


### Bug Fixes

* **transactional:** let send email omit identifiers when to is a single address ([#316](https://github.com/customerio/customerio-node/issues/316)) ([8518ce5](https://github.com/customerio/customerio-node/commit/8518ce50f04575bc782aa3d706843ed892d8195a))

## [5.13.0](https://github.com/customerio/customerio-node/compare/v5.12.0...v5.13.0) (2026-12-10)


### Features

* **customers:** list opted-out people ([#315](https://github.com/customerio/customerio-node/issues/315)) ([d309d79](https://github.com/customerio/customerio-node/commit/d309d7947f894bf83e6a8fbca3a15ae78c7acd68))
* **imports:** accept geoset imports ([#312](https://github.com/customerio/customerio-node/issues/312)) ([1bb5be4](https://github.com/customerio/customerio-node/commit/1bb5be45fb9e38bb1fd78a96af160b6de0cc358a))
* **newsletters:** trigger a repeatable send and cancel its triggers ([#313](https://github.com/customerio/customerio-node/issues/313)) ([472883e](https://github.com/customerio/customerio-node/commit/472883ea8af38f5ca67577dbc5ef6ef901530eab))
* **pipelines:** accept a track call with only a groupId ([#311](https://github.com/customerio/customerio-node/issues/311)) ([c00d9d9](https://github.com/customerio/customerio-node/commit/c00d9d93c1d5668b8ce940d5315eea0874d22864))
* **pipelines:** accept sentAt and originalTimestamp on pipelines calls ([#307](https://github.com/customerio/customerio-node/issues/307)) ([864e043](https://github.com/customerio/customerio-node/commit/864e04326a7facefadb57f096a6723cac39fe1f2))

## [5.12.0](https://github.com/customerio/customerio-node/compare/v5.11.0...v5.12.0) (2026-12-09)


### Features

* **customers:** accept an identifier type on getCustomerRelationships ([#303](https://github.com/customerio/customerio-node/issues/303)) ([e49cf72](https://github.com/customerio/customerio-node/commit/e49cf724bf23777feb6c1070b5bbac971d4b93d1))
* **exports:** add a deliveries export by campaign, action or transactional message ([#302](https://github.com/customerio/customerio-node/issues/302)) ([0334a6c](https://github.com/customerio/customerio-node/commit/0334a6c435cabc39b1e8c112450e887d48a0fde9))

## [5.11.0](https://github.com/customerio/customerio-node/compare/v5.10.1...v5.11.0) (2026-12-08)


### Features

* **audit_logs:** add audit log list and lookup calls ([#295](https://github.com/customerio/customerio-node/issues/295)) ([acf32b7](https://github.com/customerio/customerio-node/commit/acf32b7e2dbe9156a1dc7ea9325afbe66cb3e1b9))
* **live_notifications:** add live notification start, update, end and status calls ([#296](https://github.com/customerio/customerio-node/issues/296)) ([1907e53](https://github.com/customerio/customerio-node/commit/1907e53a93325d9ba0a19e2da98eed68e33e0eb8))


### Bug Fixes

* **live_notifications:** accept a cio_id identifier when starting a live notification ([#299](https://github.com/customerio/customerio-node/issues/299)) ([b5a2d63](https://github.com/customerio/customerio-node/commit/b5a2d63e1d0d8e0627207e765a3c822cdca3bf95))
* **pipelines:** accept the identity shapes the API takes and check batch items ([#297](https://github.com/customerio/customerio-node/issues/297)) ([0e0fdfe](https://github.com/customerio/customerio-node/commit/0e0fdfe56dfa190d7e17208c83f7b8903ba94ae1))

## [5.10.1](https://github.com/customerio/customerio-node/compare/v5.10.0...v5.10.1) (2026-12-07)


### Bug Fixes

* **api:** add getCollectionRows to read collections with more than one row ([#293](https://github.com/customerio/customerio-node/issues/293)) ([2249230](https://github.com/customerio/customerio-node/commit/2249230ffa5f2a3249abdbc3ad79699cfb5b1ef7))

## [5.10.0](https://github.com/customerio/customerio-node/compare/v5.9.0...v5.10.0) (2026-12-07)


### Features

* **api:** accept phone numbers on triggerBroadcast ([#290](https://github.com/customerio/customerio-node/issues/290)) ([394f93f](https://github.com/customerio/customerio-node/commit/394f93fc7260be8ca41bded851483679ec040f69))

## [5.9.0](https://github.com/customerio/customerio-node/compare/v5.8.0...v5.9.0) (2026-12-04)


### Features

* **api:** accept an audience filter on triggerBroadcast ([#285](https://github.com/customerio/customerio-node/issues/285)) ([50378a7](https://github.com/customerio/customerio-node/commit/50378a7e67e9e6cfdbdd55c8c935e7fe506ce7a1))
* **api:** accept schedule, expiry and rate limit on triggerBroadcast ([#283](https://github.com/customerio/customerio-node/issues/283)) ([30b5563](https://github.com/customerio/customerio-node/commit/30b5563e7723dff665144fae333421e4559a3f55))
* **api:** add cancelBroadcastTrigger ([#281](https://github.com/customerio/customerio-node/issues/281)) ([38411a7](https://github.com/customerio/customerio-node/commit/38411a7fafbd56fb09b564f913825da58c2e46a0))
* **api:** add collection source, sync and write lookups ([#282](https://github.com/customerio/customerio-node/issues/282)) ([fcd1639](https://github.com/customerio/customerio-node/commit/fcd16394cf2ddda4b054b12dd54a85d59a67c70d))
* **api:** add collection source, sync and write methods ([#284](https://github.com/customerio/customerio-node/issues/284)) ([0324c02](https://github.com/customerio/customerio-node/commit/0324c02da2c298ae595960870e4846461f707278))

## [5.8.0](https://github.com/customerio/customerio-node/compare/v5.7.0...v5.8.0) (2026-12-04)


### Features

* **api:** add attributes and template_id to export requests ([#280](https://github.com/customerio/customerio-node/issues/280)) ([4f9af5f](https://github.com/customerio/customerio-node/commit/4f9af5f31784d7196e42c3fc9971d8c1495808a4))

## [5.7.0](https://github.com/customerio/customerio-node/compare/v5.6.0...v5.7.0) (2026-12-04)


### Features

* **api:** add customer opt-out methods and id_type on getCustomersAttributes ([#279](https://github.com/customerio/customerio-node/issues/279)) ([79d5e0f](https://github.com/customerio/customerio-node/commit/79d5e0fe5415c02a4d4be303ccdb0a713dfe059c))
* **api:** add getTransactionalMessageContent and missing send fields ([#278](https://github.com/customerio/customerio-node/issues/278)) ([37a9ecc](https://github.com/customerio/customerio-node/commit/37a9ecc2896e1d15ca709885a411c9c01e348f44))

## [5.6.0](https://github.com/customerio/customerio-node/compare/v5.5.2...v5.6.0) (2026-12-01)


### Features

* **api:** accept device as an import type ([#275](https://github.com/customerio/customerio-node/issues/275)) ([da7ec48](https://github.com/customerio/customerio-node/commit/da7ec4872e45dd444b45569fba1f7b19e48a4d4c))

## [5.5.2](https://github.com/customerio/customerio-node/compare/v5.5.1...v5.5.2) (2026-11-24)


### Bug Fixes

* **request:** retry a 5xx whose body isn't JSON (CDP-7321) ([#273](https://github.com/customerio/customerio-node/issues/273)) ([82851e5](https://github.com/customerio/customerio-node/commit/82851e57a2152c35f7840a6b3dc71d1483064476))

## [5.5.1](https://github.com/customerio/customerio-node/compare/v5.5.0...v5.5.1) (2026-11-23)


### Bug Fixes

* **pipelines:** show Pipelines API error messages instead of "Unknown error" ([#268](https://github.com/customerio/customerio-node/issues/268)) ([002d580](https://github.com/customerio/customerio-node/commit/002d5804f012faf1a92d6dc314db4c93eccbdb41))

## [5.5.0](https://github.com/customerio/customerio-node/compare/v5.4.0...v5.5.0) (2026-11-03)


### Features

* **pipelines:** support Bearer auth with API keys in PipelinesClient ([#262](https://github.com/customerio/customerio-node/issues/262)) ([d60db2c](https://github.com/customerio/customerio-node/commit/d60db2c18028b0dcefdb8e58d51942c7d4fcd4d0))

## [5.4.0](https://github.com/customerio/customerio-node/compare/v5.3.0...v5.4.0) (2026-10-26)


### Features

* **MBL-2330:** one-key CustomerIO client ([#254](https://github.com/customerio/customerio-node/issues/254)) ([654465c](https://github.com/customerio/customerio-node/commit/654465ca0c4fcd1cd10b5d6f452992dcc6524949))

## [5.3.0]

Tagged on GitHub but never published to npm, because `package.json` was not bumped before the release. These changes ship to npm in the next release.

#### Added

- **`cc`** on transactional email requests. ([#247](https://github.com/customerio/customerio-node/pull/247))

#### Fixed

- **`SendWhatsAppRequest`** no longer sends a `from` field. ([#250](https://github.com/customerio/customerio-node/pull/250))

## [5.2.0]

This release completes the App API surface: `APIClient` now covers the full Customer.io [Journeys App API](https://docs.customer.io/api/app/). Every endpoint was verified against the live API behavior, with unit and live integration coverage.

#### Added

- **Transactional message management** on `APIClient`: `listTransactionalMessages`, `getTransactionalMessage`, `getTransactionalMessageContents`, `getTransactionalMessageMetrics`, `getTransactionalMessageMetricsLinks`, `getTransactionalMessageDeliveries`, and `updateTransactionalMessageContent`. ([#231](https://github.com/customerio/customerio-node/pull/231))
- **`sendWhatsApp`** transactional method (with a `SendWhatsAppRequest` builder). ([#238](https://github.com/customerio/customerio-node/pull/238))
- **Campaign methods**: list/get campaigns and actions, action & campaign content and localizations, metrics (campaign/action, link metrics, journey metrics), messages, and broadcast trigger status/errors. ([#232](https://github.com/customerio/customerio-node/pull/232))
- **Broadcast methods**: list/get broadcasts and actions, action content, metrics, link metrics, messages, and triggers. ([#233](https://github.com/customerio/customerio-node/pull/233))
- **Newsletter methods**: core CRUD, contents, metrics, messages, send/schedule, and localization + test-group management. ([#235](https://github.com/customerio/customerio-node/pull/235), [#236](https://github.com/customerio/customerio-node/pull/236))
- **Design Studio methods**: folders and emails (list/create/get/update/delete), email translations (languages), and components. ([#239](https://github.com/customerio/customerio-node/pull/239), [#240](https://github.com/customerio/customerio-node/pull/240))
- **Assets methods**: file upload (`createAsset`, `multipart/form-data`) and file/folder CRUD. ([#241](https://github.com/customerio/customerio-node/pull/241))
- **Collections methods**: CRUD plus content read/replace. ([#242](https://github.com/customerio/customerio-node/pull/242))
- **Deliverability methods**: ESP email-suppression management (`searchSuppression`, `getSuppressions`, `getDomainSuppressions`, `createSuppression`, `deleteSuppression`) and reporting-webhook CRUD. ([#243](https://github.com/customerio/customerio-node/pull/243))
- **Content & sender utilities**: snippet CRUD, sender-identity reads (`getSenderIdentities`, `getSenderIdentity`, `getSenderIdentityUsedBy`), and the workspace message log (`getMessages`, `getMessage`, `getArchivedMessage`). ([#244](https://github.com/customerio/customerio-node/pull/244))
- **Imports, data index & workspace info**: `createImport`, `getImport`, `batchUpdateAttributes`, `batchUpdateEvents`, `listWorkspaces`, and `getIpAddresses`. ([#245](https://github.com/customerio/customerio-node/pull/245))
- **`ObjectFilter`** type for `findObjects`, plus top-level `not` support on audience/object filters. ([#234](https://github.com/customerio/customerio-node/pull/234))

#### Fixed

- **App API metric and message query parameters** now match the API: journey metrics send `resolution`; action metrics forward `type`/`unique` correctly; unsupported `type`/`state` params were removed; and campaign-metric `version` is optional. ([#237](https://github.com/customerio/customerio-node/pull/237))

## [5.1.0]

#### Added

- **Track API completeness.** Added the remaining Track API methods to `TrackClient`: `entity` (the single-request counterpart to `batch`), `addCustomersToSegment`, `removeCustomersFromSegment`, `submitForm`, `reportMetric`, `getAccountRegion`, and `unsubscribe`. ([#224](https://github.com/customerio/customerio-node/pull/224))
- **`verifyRequestSignature`** helper for validating inbound Customer.io reporting webhooks. It recomputes the HMAC-SHA256 signature from your signing secret and compares it in constant time. ([#227](https://github.com/customerio/customerio-node/pull/227))
- **App API customer & object methods** on `APIClient`: `getCustomerActivities`, `getCustomerMessages`, `getCustomerRelationships`, `getCustomerSegments`, `getCustomerSubscriptionPreferences`, `searchCustomers`, `getCustomersAttributes`, `getObjectAttributes`, `getObjectRelationships`, `findObjects`, `listObjectTypes`, and `listActivities`. ([#228](https://github.com/customerio/customerio-node/pull/228))
- **App API segment & subscription methods** on `APIClient`: `listSegments`, `createSegment`, `getSegment`, `deleteSegment`, `getSegmentCustomerCount`, `getSegmentMembership`, `getSegmentUsedBy`, `listSubscriptionTopics`, `listSubscriptionChannels`, and `getSubscriptionCenterToken`. ([#229](https://github.com/customerio/customerio-node/pull/229))

#### Fixed

- **`addDevice` no longer drops a `last_used` timestamp of `0`.** A truthy guard previously discarded the Unix epoch; any valid timestamp is now sent. ([#224](https://github.com/customerio/customerio-node/pull/224))

#### Changed

- **API method documentation moved out of the README** into per-client guides under [`docs/`](https://github.com/customerio/customerio-node/tree/main/docs) (Track, App, Pipelines, and Webhooks); the README now links to them. ([#225](https://github.com/customerio/customerio-node/pull/225))

#### Internal

- Publish the generated Typedoc API reference to GitHub Pages via a CI workflow. ([#225](https://github.com/customerio/customerio-node/pull/225))
- Bump `tar` dev dependency from 7.5.15 to 7.5.16. ([#223](https://github.com/customerio/customerio-node/pull/223))

## [5.0.1]

#### Fixed

- **`triggerBroadcast` now treats `data` and `recipients` as optional**, matching the documented API. Calling with only a broadcast id no longer throws a `TypeError`, and empty `data` / `recipients` objects are omitted from the request payload instead of producing a 422 (`empty recipients filter is not valid`) from the API — so `api.triggerBroadcast(id)` sends the broadcast to its configured recipients. The parameters are positional: to pass `recipients` without `data`, use `triggerBroadcast(id, undefined, recipients)`. ([#220](https://github.com/customerio/customerio-node/pull/220))

## [5.0.0]

The internals of `lib/request.ts` have been rewritten on top of native `fetch` (no more `https.request`), and a new `PipelinesClient` has been added for the Pipelines API. The existing `TrackClient` / `APIClient` method surface is unchanged. Most users will not need to update any code; the breaking changes are documented below.

#### Breaking

- **`CustomerIORequestError.response` type narrowed (TypeScript only).** It is now a `ResponseLike` interface (`{ statusCode: number; headers: Record<string, string>; ok: boolean }`) instead of `http.IncomingMessage`. The runtime properties that the SDK has always populated (`statusCode`, response `headers`) are preserved. If your code reads `err.response.rawHeaders` or `err.response.socket`, or uses `instanceof http.IncomingMessage`, update it to read the lowercased `err.response.headers` object instead.
- **The `Region` constructor now requires a third `pipelinesUrl` argument.** Code that constructs `Region` directly with the two-argument signature (`new Region(trackUrl, apiUrl)`) will fail to type-check and must be updated to pass an explicit Pipelines host. Code that only consumes the exported `RegionUS` and `RegionEU` constants is unaffected.
- **The underlying request mechanism now uses `fetch`.** If you were handling errors based on `instanceof` or `Error.message` you may need to update your handlers to use native `fetch` errors.

#### Changed

- **Outbound header names are now lowercased on the wire.** This is per the WHATWG fetch spec. The Customer.io API is case-insensitive, so this only matters if you grep your own outbound HTTP logs.
- **TCP keepalive is enabled by default.** undici's connection pool reuses sockets across calls. Performance improves under sustained load; file-descriptor usage profile shifts slightly.
- **`User-Agent` bumps from `Customer.io Node Client/4.x` to `Customer.io Node Client/5.0.0`.**
- **Dependency updates** ([#196](https://github.com/customerio/customerio-node/pull/196)), ([#207](https://github.com/customerio/customerio-node/pull/207)), ([#208](https://github.com/customerio/customerio-node/pull/208)), ([#209](https://github.com/customerio/customerio-node/pull/209))
- **Make `getCustomersByEmail` query safe** ([#193](https://github.com/customerio/customerio-node/pull/193))
- **Resolve on any 2XX status code** ([#192](https://github.com/customerio/customerio-node/pull/192))

#### Added

- **Automatic retries** with exponential backoff and jitter, shared across `TrackClient`, `APIClient`, and `PipelinesClient`. Transient network errors and the retryable status codes `408`, `429`, `500`, `502`, `503`, `504`, `522`, `524` are retried (default 3 attempts); other 4xx responses are not. A `Retry-After` header is honored when present, and retried attempts carry an `X-Retry-Count` header. Configure or disable via a `retry` option on any client (`{ maxRetries: 0 }` to opt out). See the Retries section in the README. ([#213](https://github.com/customerio/customerio-node/pull/213))
- New `PipelinesClient` for the [Pipelines API](https://docs.customer.io/files/pipelines.json). Provides `identify`, `track`, `page`, `screen`, `group`, `alias`, and `batch` methods. Auto-fills `messageId`, `timestamp`, and `context.library` on every payload, and supports an optional `defaultContext` and `strictMode` on the client. See the new Pipelines section in the README. ([#204](https://github.com/customerio/customerio-node/pull/204))
- `Region` now exposes a `pipelinesUrl` field, and `RegionUS` / `RegionEU` point at `cdp.customer.io` and `cdp-eu.customer.io` respectively. ([#203](https://github.com/customerio/customerio-node/pull/203))
- `CIORequest.options()` now merges custom headers supplied via `defaults.headers`. Standard headers (`Authorization`, `Content-Type`, `Content-Length`, `User-Agent`) always win and cannot be clobbered. ([#215](https://github.com/customerio/customerio-node/pull/215))
- **Bun support.** Bun (latest) is now part of the CI matrix alongside Node 22 / 24 / 26. Runtimes that implement standard `fetch` should work, though only Bun and Node are explicitly tested. ([#197](https://github.com/customerio/customerio-node/pull/197))
- **307 and 308 redirects are now explicitly covered** in the test suite (previously only 301/302 had direct test coverage).
- **Live dogfood suite** (`npm run test:live`). Pre-release smoke test against a real workspace. Not part of `npm test`; gated on `CIO_LIVE=1` plus credentials. ([#201](https://github.com/customerio/customerio-node/pull/201))
- **v2 Batch method** added to the `Track` client ([#194](https://github.com/customerio/customerio-node/pull/194))
- **Fix `instanceof` checks** for safety in cases of duplicate installs or cross-realm matching ([#198](https://github.com/customerio/customerio-node/pull/198))

#### Internal

- `lib/request.ts` rewritten on top of native `fetch` with `redirect: 'manual'` and `AbortSignal.timeout`. The Authorization-strip rule on cross-host redirects, the timeout error message string, and `err.code` on network errors (`ECONNREFUSED` / `ENOTFOUND` / `ECONNRESET`) are all preserved. No runtime dependency on the `https` module. ([#200](https://github.com/customerio/customerio-node/pull/200))
- `nock` upgraded to `^14` (the only version that intercepts undici's `fetch`).
- Omit `Content-Length` header on requests without a body ([#199](https://github.com/customerio/customerio-node/pull/199))
- Convert ESLint config from CJS to ESM ([#211](https://github.com/customerio/customerio-node/pull/211))
- Dynamically create `lib/version.ts` file ([#210](https://github.com/customerio/customerio-node/pull/210))

## [4.5.1]

#### Fixed

- Fix redirect handler shadowing request body with response body ([#185](https://github.com/customerio/customerio-node/pull/185))
- Strip Authorization header on non-customer.io redirects ([#186](https://github.com/customerio/customerio-node/pull/186))
- URL-encode path parameters in APIClient ([#187](https://github.com/customerio/customerio-node/pull/187))

## [4.5.0]

#### Changed

- **BREAKING:** Drop support for Node.js versions that have reached end-of-life. Supported versions now follow the [Node.js release schedule](https://nodejs.org/en/about/previous-releases) — Current, Active LTS, and Maintenance LTS only (currently Node.js 22, 24, and 26). Added an `engines` field to `package.json`. ([#180](https://github.com/customerio/customerio-node/pull/180))
- **BREAKING:** Fix `triggerBroadcast` API path by removing erroneous `/api` prefix, and rename the `id` parameter to `broadcastId` for clarity ([#179](https://github.com/customerio/customerio-node/pull/179))
- Bump third-party dependencies: `@types/node`, `@types/sinon`, `ava`, `js-yaml`, `lodash`, `minimatch`, `nyc`, `picomatch`, `pretty-quick`, `sinon` ([#167](https://github.com/customerio/customerio-node/pull/167), [#169](https://github.com/customerio/customerio-node/pull/169), [#177](https://github.com/customerio/customerio-node/pull/177), [#178](https://github.com/customerio/customerio-node/pull/178), [#181](https://github.com/customerio/customerio-node/pull/181))

#### Added

- Add `body` property to `SendEmailRequestWithTemplate` type definition ([#172](https://github.com/customerio/customerio-node/pull/172))

#### Fixed

- Add timeout handling for HTTP requests ([#173](https://github.com/customerio/customerio-node/pull/173))

## [4.4.0]

#### Added

- Add support for sending transactional in-app messages ([#174](https://github.com/customerio/customerio-node/pull/174))

## [4.3.0]

#### Added

- Add support for sending transactional Inbox messages ([#170](https://github.com/customerio/customerio-node/pull/170))

## [4.2.0]

#### Added

- Add support for sending transactional SMS messages ([#164](https://github.com/customerio/customerio-node/pull/164))

## [4.1.1]

#### Fixed

- Explicitly initialize a variable to avoid build errors ([#143](https://github.com/customerio/customerio-node/issues/143))

## [4.1.0]

#### Added

- Add support for sending [transactional push messages](https://customer.io/docs/transactional-api/#transactional-push-notifications) ([#141](https://github.com/customerio/customerio-node/pull/141))

## [4.0.0]

#### Changed

- Updated transactional email request parameter `amp_body` to `body_amp` for consistency across APIs ([#137](https://github.com/customerio/customerio-node/pull/137/files))

## [3.5.1]

#### Fixed

- Handle redirect responses from the track and app apis ([#135](https://github.com/customerio/customerio-node/pull/135))

## [3.5.0]

#### Added

- Added `getAttributes` method ([#129](https://github.com/customerio/customerio-node/pull/129))

#### Fixed

- Pass query parameters for `getCustomersByEmail` to prevent `400` responses from Customer.io ([#132](https://github.com/customerio/customerio-node/pull/132))

## [3.4.1]

#### Added

- Added `disable_css_preprocessing` and `language` optional fields ([#127](https://github.com/cusotmerio/customerio-node/pull/127))

## [3.4.0]

#### Added

- Add export methods to the api class ([#120](https://github.com/cusotmerio/customerio-node/pull/120))
- Add customer lookup by email method to the api class ([#124](https://github.com/customerio/customerio-node/pull/124))
- Add unsuppress method to the track class ([#123](https://github.com/customerio/customerio-node/pull/123))

#### Changed

- Update `minimatch` (dev only) ([#121](https://github.com/customerio/customerio-node/pull/121))

## [3.3.6]

#### Fixed

- Republish to npm since `3.3.5` didn't include the correct changes ([Context](https://github.com/customerio/customerio-node/pull/115#issuecomment-1249269246))

## [3.3.5]

#### Fixed

- Add extra device attributes to attributes object in `addDevice` ([#115](https://github.com/customerio/customerio-node/pull/115))

## [3.3.4]

### Fixed

- Re-publish to npm since `3.3.3` didn't include the correct changes ([Context](https://github.com/customerio/customerio-node/pull/114#issuecomment-1237347175))

## [3.3.3]

### Fixed

- Use the track api url instead of the app api url for `mergeCustomers` ([#114](https://github.com/customerio/customerio-node/pull/114))

## [3.3.2]

### Changed

- Add more files to the npm ignore file ([#109](https://github.com/customerio/customerio-node/pull/109))
- Attempt to re-publish to get a proper build before publishing

## [3.3.1]

### Changed

- Export `CustomerIORequestError` in Typescript types ([#108](https://github.com/customerio/customerio-node/pull/108))

## [3.3.0]

### Added

- Added support for use with gitpod ([#101](https://github.com/customerio/customerio-node/pull/101))
- Added support for invite-type anonymous event tracking ([#106](https://github.com/customerio/customerio-node/pull/106), [#107](https://github.com/customerio/customerio-node/pull/107))

### Updated

- Export more types from `request.ts` ([#102](https://github.com/customerio/customerio-node/pull/102))

### Fixed

- Fix instances of `customerio-node` running without a `package.json` alongside the code ([#105](https://github.com/customerio/customerio-node/pull/105))

## [3.2.0]

- Add support for push metrics tracking endpoint ([#98](https://github.com/customerio/customerio-node/pull/98))

## [3.1.4]

- Add `send_at` to transactional message attributes ([#97](https://github.com/customerio/customerio-node/pull/97))
- Set `User-Agent` for proper source attributes on activity logs ([#96](https://github.com/customerio/customerio-node/pull/96))

## [3.1.3]

- Revert [#93](https://github.com/customerio/customerio-node/pull/93) due to a crashing bug ([#95](https://github.com/customerio/customerio-node/pull/95))

## [3.1.2]

- Set `User-Agent` for property source attributes on activity logs ([#93](https://github.com/customerio/customerio-node/pull/93))

## [3.1.1]

- Fixed types for the `fake_bcc` parameter for transactional emails ([#92](https://github.com/customerio/customerio-node/pull/92))

## [3.1.0]

- Adding support for [Merge Customers API](https://customer.io/docs/api/#operation/merge)

## [3.0.3]

- Fix an issue with some instances of `HTTPS.request` in certain runtimes ([#83](https://github.com/customerio/customerio-node/pull/83))

## [3.0.2]

- Fix a few issues in the README documentation ([#73](https://github.com/customerio/customerio-node/pull/73))
- Allow `subject` and `body` to be overridden independent of `from` for transactional messages ([#75](https://github.com/customerio/customerio-node/pull/75))

## [3.0.1]

- Fix an issue calculating the content length of multi-byte utf-8 string characters ([#69](https://github.com/customerio/customerio-node/pull/69))

## [3.0.0]

- (**BREAKING**) Remove the dependency on `request` ([#62](https://github.com/customerio/customerio-node/pull/62))

  - We don't expect this to break many consumers of `customerio-node`. Unless you were using [`request`](https://github.com/request/request#requestoptions-callback) specific options, you don't need to make any changes.

- (**BREAKING**) Return an `Error` instance for non-`2XX` status codes ([#62](https://github.com/customerio/customerio-node/pull/62))

  - We don't expect this to break many consumers of `customerio-node`. Unless you were using `instanceof` to check the type of error returned from track or api methods, you don't need to make any changed. `message`, `statusCode`, `response`, and `body` are still accessible as properties on the error.

- (**BREAKING**) `trackAnonymous` now requires an `anonymous_id` and cannot trigger campaigns. If you previously used anonymous events to trigger campaigns, you can still do so [directly through the API](https://customer.io/docs/api/#operation/trackAnonymous). We now refer to anonymous events that trigger campaigns as "invite events".

- (**BREAKING**) Restructure the package to have a single entry point, rather than three. This is more of a standard package structure, and is more future-proof. ([#63](https://github.com/customerio/customerio-node/pull/63))

- Return a readable message when the server returns an array of errors instead of `Unknown error` ([#62](https://github.com/customerio/customerio-node/pull/62))

## [2.1.1]

### Changed

- Fix exported typings for folks using `customerio-node` with Typescript ([#56](https://github.com/customerio/customerio-node/pull/56))

## [2.1.0]

### Changed

- Upgrade `ini` from 1.3.5 to 1.3.8 ([#36](https://github.com/customerio/customerio-node/pull/36))

### Added

- Convert `customerio-node` to Typescript ([#49](https://github.com/customerio/customerio-node/pull/49))

## [2.0.0]

### Changed

- (Breaking) Move triggerBroadcast method from Track to API class ([#46](https://github.com/customerio/customerio-node/pull/46))

## [1.1.0]

### Added

- Support for the EU region

## [1.0.0]

### Added

- Support for the Transactional API

### Removed

- `addToSegment` and `removeFromSegment` methods

### Changed

- IDs in the URLs are now escaped.
- Improved validations for data that's passed in.

## [0.7.0]

### Changed

- Catch scenarios where a response body is unexpectedly `null` ([#25](https://github.com/customerio/customerio-node/pull/25))

### Added

- Allow request defaults to be overridden ([#26](https://github.com/customerio/customerio-node/pull/26))
- New API call for supressing customers ([#27](https://github.com/customerio/customerio-node/pull/27))

## [0.6.0]

### Changed

- Add missing API params to `triggerBroadcast` ([#19](https://github.com/customerio/customerio-node/pull/19))
- Further improve the `triggerBroadcast` API call and catch additional params ([#20](https://github.com/customerio/customerio-node/pull/20))
- Switch from Travis CI to Circle CI ([#21](https://github.com/customerio/customerio-node/pull/21))

## [0.5.0]

### Added

- New API calls for manual segments (`addToSegment`, `removeFromSegment`) ([#16](https://github.com/customerio/customerio-node/pull/16))

## [0.4.0]

### Added

- New API call for adding and removing devices from push notifications ([#14](https://github.com/customerio/customerio-node/pull/14))

## [0.3.0]

### Changed

- Huge thanks to [@jescalan](https://github.com/jescalan) for his work in modernizing the Javascript to es6 along with updating dependencies. ([#13](https://github.com/customerio/customerio-node/pull/13))
- README now has the correct Travis-CI badge
- README has standardized and expanded examples ([#10](https://github.com/customerio/customerio-node/issues/10))
- Fixed link in README to official Customer.io API docs
- Cleaned up .gitignore by removing unnecessary ignore statements

### Added

- This CHANGELOG file along with historical changes to provide better transparancy to changes made to the library
- New API call for API triggered broadcasts
  - Added a test for the new call
  - Added an example for the new call to README and examples/ dir
- An example config file for the practical examples
- Travis-CI builds now use currently maintained LTS versions of Node.JS (6, 8, 9)

### Removed

- .gitkeep files no longer necessary to preserve directories

## [0.2.0] - 2015-07-22

### Removed

- url.resolve() removed from API calls

## [0.1.0] - 2015-07-22

### Added

- Initial API client library
  - Create Identify call
  - Create Track call
  - Create Track Page View call
  - Create Customer Delete call
  - Test suite for API calls
- HTTP Request middleware
  - Create request handler with RSVP.js
  - Create options method for unifying all request calls
  - Create POST request
  - Create PUT request
  - Create DELETE request
  - Test suite for middleware

[unreleased]: https://github.com/customerio/customerio-node/compare/v1.0.0...HEAD
[0.3.0]: https://github.com/customerio/customerio-node/compare/d3df250...v0.3.0
[0.2.0]: https://github.com/customerio/customerio-node/compare/54e7c68...d3df250
[0.1.0]: https://github.com/customerio/customerio-node/compare/943668e...54e7c68
