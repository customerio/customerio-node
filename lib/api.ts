import type { BearerAuth, RequestData, RequestDefaults, RetryOptions } from './request';
import Request from './request';
import { Region, RegionUS } from './regions';
import {
  SendEmailRequest,
  SendPushRequest,
  SendSMSRequest,
  SendWhatsAppRequest,
  SendInboxMessageRequest,
  SendInAppRequest,
} from './api/requests';
import { isEmpty, isIdentifierType, isObjectIdType, buildQueryString, MissingParamError } from './utils';
import type { BroadcastTriggerFilter, Filter, ObjectFilter } from './types';
import { IdentifierType } from './types';

/** Which identifier kind the values in an object endpoint refer to. */
export type ObjectIdType = 'object_id' | 'cio_object_id';

/** Cursor pagination shared by most App API list endpoints. */
export type PaginationOptions = {
  /** Pagination cursor returned as `next` by a previous page. */
  start?: string;
  /** Maximum number of results to return in the page. */
  limit?: number;
};

/** Options for {@link APIClient.getCustomerActivities}. */
export type CustomerActivitiesOptions = PaginationOptions & {
  /** Which identifier kind `customerId` is. Defaults to the API's default (`id`). */
  idType?: IdentifierType;
  /** Filter to a single activity type (e.g. `attribute_change`, `event`). */
  type?: string;
  /** Filter to activities with this name (e.g. the event name). */
  name?: string;
};

/** Options for {@link APIClient.getCustomerMessages}. */
export type CustomerMessagesOptions = PaginationOptions & {
  idType?: IdentifierType;
  /** Only include messages after this Unix timestamp (seconds). */
  start_ts?: number;
  /** Only include messages before this Unix timestamp (seconds). */
  end_ts?: number;
};

/** Options for {@link APIClient.getCustomerSubscriptionPreferences}. */
export type CustomerSubscriptionPreferencesOptions = {
  idType?: IdentifierType;
  /** IETF language tag used to localize topic names in the response. */
  language?: string;
};

/** A channel a person can opt out of a sender on. */
export type OptoutChannel = 'sms' | 'whatsapp';

/** One sender/channel entry for {@link APIClient.updateCustomerOptouts}. */
export type CustomerOptoutUpdate = {
  /**
   * The sender to opt the person out of, or back in to. For SMS, a sender phone
   * number (E.164), an alphanumeric sender ID, or a messaging-service SID; for
   * WhatsApp, the sender phone number.
   */
  from: string;
  /** `true` opts the person out of the sender, `false` opts them back in. */
  optout: boolean;
  /** The channel for the opt-out. The API defaults to `sms` when omitted. */
  channel?: OptoutChannel;
};

/** Options for {@link APIClient.listOptouts}. */
export type ListOptoutsOptions = PaginationOptions & {
  /**
   * Only return people opted out of this sender, on any channel. For SMS, a
   * sender phone number (E.164), an alphanumeric sender ID, or a
   * messaging-service SID; for WhatsApp, the sender phone number.
   */
  from?: string;
};

/** Options for {@link APIClient.getObjectRelationships}. */
export type ObjectRelationshipsOptions = PaginationOptions & {
  /** Which identifier kind `objectId` is. Defaults to the API's default (`object_id`). */
  idType?: ObjectIdType;
};

/** Options for {@link APIClient.listActivities}. */
export type ListActivitiesOptions = PaginationOptions & {
  /** Filter to a single activity type. */
  type?: string;
  /** Filter to activities with this name. */
  name?: string;
  /** Include activities from deleted people. */
  deleted?: boolean;
  /** Scope to a single person's activities. */
  customerId?: string | number;
  /** Which identifier kind `customerId` is. */
  idType?: IdentifierType;
};

/** The definition for a new manual segment created via {@link APIClient.createSegment}. */
export type SegmentInput = {
  /** The segment's display name. */
  name: string;
  /** An optional description. */
  description?: string;
};

/** Time unit for metric reports. */
export type MetricsPeriod = 'hours' | 'days' | 'weeks' | 'months';

/** Options for {@link APIClient.getTransactionalMessageMetrics}. */
export type TransactionalMetricsOptions = {
  /** The time unit each step represents. */
  period?: MetricsPeriod;
  /** The number of periods to report over. */
  steps?: number;
};

/** Options for {@link APIClient.getTransactionalMessageLinkMetrics}. */
export type TransactionalLinkMetricsOptions = TransactionalMetricsOptions & {
  /** When `true`, count unique clicks per link rather than total clicks. */
  unique?: boolean;
};

/** Options for {@link APIClient.getTransactionalMessageDeliveries}. */
export type TransactionalDeliveriesOptions = PaginationOptions & {
  /** Filter to deliveries with this metric (e.g. `delivered`, `opened`, `bounced`). */
  metric?: string;
  /** Only include deliveries after this Unix timestamp (seconds). */
  start_ts?: number;
  /** Only include deliveries before this Unix timestamp (seconds). */
  end_ts?: number;
  /** When `true`, include tracked responses (reply/click data) on each delivery. */
  get_tracked_responses?: boolean;
};

/**
 * Message channel a metric/message query can be scoped to: the `type` filter on campaign and
 * broadcast metrics and on message lists. It only filters what the API returns; filtering by
 * `web_push` sends nothing.
 */
export type MetricType =
  | 'email'
  | 'webhook'
  | 'twilio'
  | 'whatsapp'
  | 'slack'
  | 'push'
  | 'web_push'
  | 'in_app'
  | 'live_notification';

/** Resolution (bucket size) for time-series metric reports. */
export type MetricResolution = 'hours' | 'hourly' | 'days' | 'daily' | 'weeks' | 'weekly' | 'months' | 'monthly';

/** Metrics API version for campaign metric reports. */
export type CampaignMetricsVersion = '1' | '2';

/** Reporting window shared by all metric reports. */
export type MetricsWindowOptions = {
  /** The time unit each step represents. */
  period?: MetricsPeriod;
  /** The number of periods to report over. */
  steps?: number;
};

/** Options for channel-scoped metric reports (e.g. broadcast/campaign resource metrics). */
export type MetricsOptions = MetricsWindowOptions & {
  /** Scope the report to a single channel. */
  type?: MetricType;
};

/** Options for link (click) metric reports. */
export type LinkMetricsOptions = MetricsWindowOptions & {
  /** When `true`, count unique clicks per link rather than total clicks. */
  unique?: boolean;
};

/** Options for campaign resource metric reports. */
export type CampaignMetricsOptions = MetricsWindowOptions & {
  /** Metrics API version (`"1"` or `"2"`). Optional; the API defaults it. */
  version?: CampaignMetricsVersion;
  /** Scope the report to a single channel. */
  type?: MetricType;
  /** Resolution (bucket size) of the report. */
  res?: MetricResolution;
  /** IANA timezone for bucket boundaries (e.g. `America/New_York`). */
  tz?: string;
  /** Inclusive start of the window, as a Unix timestamp (seconds). */
  start?: number;
  /** Inclusive end of the window, as a Unix timestamp (seconds). */
  end?: number;
};

/**
 * Options for campaign action metric reports. Like {@link CampaignMetricsOptions}
 * but without `type` — action metrics are always aggregated across all channels.
 */
export type CampaignActionMetricsOptions = MetricsWindowOptions & {
  /** Metrics API version (`"1"` or `"2"`). Optional; the API defaults it. */
  version?: CampaignMetricsVersion;
  /** Resolution (bucket size) of the report. */
  res?: MetricResolution;
  /** IANA timezone for bucket boundaries (e.g. `America/New_York`). */
  tz?: string;
  /** Inclusive start of the window, as a Unix timestamp (seconds). */
  start?: number;
  /** Inclusive end of the window, as a Unix timestamp (seconds). */
  end?: number;
};

/** Required options for {@link APIClient.getCampaignJourneyMetrics}. */
export type JourneyMetricsOptions = {
  /** Inclusive start of the window, as a Unix timestamp (seconds). */
  start: number;
  /** Inclusive end of the window, as a Unix timestamp (seconds). */
  end: number;
  /** Resolution (bucket size) of the report. */
  res: MetricResolution;
};

/** Options for {@link APIClient.getCampaignMessages}. */
export type CampaignMessagesOptions = PaginationOptions & {
  /** Scope to a single channel. */
  type?: MetricType;
  /** Filter to deliveries with this metric (e.g. `delivered`, `opened`, `bounced`). */
  metric?: string;
  /** Include drafted (unsent) messages. */
  drafts?: boolean;
  /** Only include deliveries after this Unix timestamp (seconds). */
  start_ts?: number;
  /** Only include deliveries before this Unix timestamp (seconds). */
  end_ts?: number;
  /** When `true`, include tracked responses on each delivery. */
  get_tracked_responses?: boolean;
};

/** Options for {@link APIClient.getBroadcastMessages}. */
export type BroadcastMessagesOptions = PaginationOptions & {
  /** Filter to deliveries with this metric (e.g. `delivered`, `opened`, `bounced`). */
  metric?: string;
  /** Scope to a single channel. */
  type?: MetricType;
  /** Only include deliveries after this Unix timestamp (seconds). */
  start_ts?: number;
  /** Only include deliveries before this Unix timestamp (seconds). */
  end_ts?: number;
  /** When `true`, include tracked responses on each delivery. */
  get_tracked_responses?: boolean;
};

/** Sort direction for list endpoints that support it. */
export type SortDirection = 'asc' | 'desc';

/** Options for {@link APIClient.listNewsletters}. */
export type ListNewslettersOptions = PaginationOptions & {
  /** Sort order by creation time. */
  sort?: SortDirection;
};

/**
 * Message channel a newsletter can be scoped to. Newsletters support a slightly
 * different channel set than campaigns/broadcasts (notably `inbox`, and no
 * `whatsapp`/`slack`).
 */
export type NewsletterChannelType = 'email' | 'webhook' | 'twilio' | 'push' | 'in_app' | 'inbox';

/**
 * Options for newsletter metric reports (newsletter + content level).
 *
 * Note: newsletter metrics are always aggregated across all channels — the API
 * does not accept a channel `type` filter here (unlike campaigns/broadcasts).
 */
export type NewsletterMetricsOptions = {
  period?: MetricsPeriod;
  steps?: number;
};

/** Options for {@link APIClient.getNewsletterMessages}. */
export type NewsletterMessagesOptions = PaginationOptions & {
  /** Filter to deliveries with this metric (e.g. `delivered`, `opened`, `bounced`). */
  metric?: string;
  /** Scope to a single channel. */
  type?: NewsletterChannelType;
  /** Only include deliveries after this Unix timestamp (seconds). */
  start_ts?: number;
  /** Only include deliveries before this Unix timestamp (seconds). */
  end_ts?: number;
  /** When `true`, include tracked responses on each delivery. */
  get_tracked_responses?: boolean;
};

/** Sort field for Design Studio list endpoints. */
export type DesignStudioSortBy = 'created' | 'updated' | 'name';

/** Filters, sorting, and pagination shared by the Design Studio list endpoints (page-based, not cursor-based). */
export type DesignStudioListOptions = {
  /** Only list nodes directly within this folder (omit for the root). */
  parentFolderId?: string;
  /** When `true`, return only direct children rather than the whole subtree. */
  directDescendantsOnly?: boolean;
  /** Field to sort by. Defaults to `created`. */
  sortBy?: DesignStudioSortBy;
  /** Sort direction. Defaults to `asc`. */
  sortOrder?: SortDirection;
  /** Only nodes created before this Unix timestamp (seconds). */
  createdBefore?: number;
  /** Only nodes created after this Unix timestamp (seconds). */
  createdAfter?: number;
  /** Only nodes updated before this Unix timestamp (seconds). */
  updatedBefore?: number;
  /** Only nodes updated after this Unix timestamp (seconds). */
  updatedAfter?: number;
  /** 1-based page number. Defaults to 1. */
  page?: number;
  /** Page size, 1–10000. Defaults to 1000. */
  limit?: number;
};

/** Tri-state filter for {@link ListDesignStudioEmailsOptions}: `'true'`/`'false'` to filter, or `'any'` for no filter. */
export type DesignStudioEmailFilter = 'true' | 'false' | 'any';

/** Options for {@link APIClient.listDesignStudioEmails}. */
export type ListDesignStudioEmailsOptions = DesignStudioListOptions & {
  /** Filter by the template flag, or `'any'`. */
  isTemplate?: DesignStudioEmailFilter;
  /** Filter by the presence of translations, or `'any'`. */
  hasTranslations?: DesignStudioEmailFilter;
  /** Filter by linked-to-a-message status, or `'any'`. */
  isLinked?: DesignStudioEmailFilter;
};

/** The `content` block of a Design Studio email. */
export type DesignStudioEmailContent = {
  subject?: string;
  preheader_text?: string;
  html?: string;
  amp?: string;
  text?: string;
};

/** The `envelope` block of a Design Studio email. */
export type DesignStudioEmailEnvelope = {
  from_id?: number;
  reply_to_id?: number;
  recipient?: string;
  bcc?: string;
  fake_bcc?: boolean;
  cc?: string;
  headers?: Array<Record<string, any>>;
};

/** Definition for creating a Design Studio email via {@link APIClient.createDesignStudioEmail}. */
export type DesignStudioEmailInput = {
  /** The email's display name (required). */
  name: string;
  /** Parent folder UUID. Omit or pass `null` for the root. */
  parent_folder_id?: string | null;
  /** Whether the email is a reusable template. */
  is_template?: boolean;
  content?: DesignStudioEmailContent;
  envelope?: DesignStudioEmailEnvelope;
  /** Content transformers (e.g. `url_parameters`, `css_inliner`, `accessibility`). */
  transformers?: Record<string, any>;
};

/**
 * Fields for updating a Design Studio email via {@link APIClient.updateDesignStudioEmail}.
 * At least one must be provided. `parent_folder_id` is tri-state: omit to keep the current
 * parent, `null` to move to the root, or a UUID to move into that folder.
 */
export type DesignStudioEmailUpdate = {
  name?: string;
  parent_folder_id?: string | null;
  is_template?: boolean;
  content?: DesignStudioEmailContent;
  envelope?: DesignStudioEmailEnvelope;
  transformers?: Record<string, any>;
};

/** Definition for creating a Design Studio folder via {@link APIClient.createDesignStudioFolder}. */
export type DesignStudioFolderInput = {
  /** The folder's display name (required). */
  name: string;
  /** Parent folder UUID. Omit or pass `null` for the root. */
  parent_folder_id?: string | null;
};

/**
 * Fields for updating a Design Studio folder via {@link APIClient.updateDesignStudioFolder}.
 * At least one must be provided. `parent_folder_id` is tri-state: omit to keep the current
 * parent, `null` to move to the root, or a UUID to move into that folder.
 */
export type DesignStudioFolderUpdate = {
  name?: string;
  parent_folder_id?: string | null;
};

/** Definition for creating a Design Studio email translation via {@link APIClient.createDesignStudioEmailLanguage}. */
export type DesignStudioEmailTranslationInput = {
  /** IETF language tag for the translation (required). */
  language: string;
  /** Content overrides. Omitted blocks are inherited from the default-language email. */
  content?: DesignStudioEmailContent;
  envelope?: DesignStudioEmailEnvelope;
  transformers?: Record<string, any>;
};

/**
 * Fields for updating a Design Studio email translation via {@link APIClient.updateDesignStudioEmailLanguage}.
 * At least one must be provided. The language itself is immutable (taken from the path).
 */
export type DesignStudioEmailTranslationUpdate = {
  content?: DesignStudioEmailContent;
  envelope?: DesignStudioEmailEnvelope;
  transformers?: Record<string, any>;
};

/** Options for {@link APIClient.listDesignStudioComponents}. */
export type ListDesignStudioComponentsOptions = DesignStudioListOptions & {
  /** Only list components with this tag. */
  tag?: string;
};

/** Definition for creating a Design Studio component via {@link APIClient.createDesignStudioComponent}. */
export type DesignStudioComponentInput = {
  /** The component's display name (required). */
  name: string;
  /** The component's tag — unique per workspace (required). */
  tag: string;
  /** Parent folder UUID. Omit or pass `null` for the root. */
  parent_folder_id?: string | null;
  /** The component's HTML content. */
  content?: string;
};

/**
 * Fields for updating a Design Studio component via {@link APIClient.updateDesignStudioComponent}.
 * At least one must be provided. `parent_folder_id` is tri-state: omit to keep the current parent,
 * `null` to move to the root, or a UUID to move into that folder.
 */
export type DesignStudioComponentUpdate = {
  name?: string;
  tag?: string;
  parent_folder_id?: string | null;
  content?: string;
};

/** Filters and pagination shared by the asset list endpoints (page-based). */
export type AssetListOptions = {
  /** Only list assets directly within this folder id (omit for all/root). */
  parentFolderId?: number;
  /** When `true`, return only direct children rather than the whole subtree. */
  directDescendantsOnly?: boolean;
  /** 1-based page number. Defaults to 1. */
  page?: number;
  /** Page size, 1–10000. Defaults to 1000. */
  limit?: number;
};

/**
 * Definition for uploading a file via {@link APIClient.createAsset}.
 *
 * The API accepts images (`image/bmp`, `image/jpeg`, `image/jpg`, `image/png`,
 * `image/gif`) and `application/pdf`, up to 2 MB (images max 4096px per side).
 */
export type CreateAssetInput = {
  /** File contents. A `Uint8Array` (a `Buffer`, e.g. from `fs.readFileSync`, is one), `ArrayBuffer`, `Blob`, or `string`. */
  data: Uint8Array | ArrayBuffer | Blob | string;
  /** Filename — also the multipart filename, the default asset `name`, and (when `contentType` is omitted) the source for the derived content type. */
  filename: string;
  /**
   * MIME type of the upload. When omitted, the SDK derives it from the `filename` extension
   * for the accepted image/PDF types (`.bmp`, `.jpg`/`.jpeg`, `.png`, `.gif`, `.pdf`).
   */
  contentType?: string;
  /** Asset name. Defaults to `filename`. */
  name?: string;
  /** Parent folder id. Omit for the root. */
  parentFolderId?: number;
};

/**
 * Accepted upload extensions mapped to their MIME type. Used to set the multipart
 * part's `Content-Type` client-side when the caller omits `contentType`: an untyped
 * `Blob` is serialized as `application/octet-stream`, which the Assets API rejects,
 * and the API's own extension fallback only runs when the part carries no type at all.
 */
const ASSET_CONTENT_TYPE_BY_EXTENSION: Record<string, string> = {
  bmp: 'image/bmp',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  pdf: 'application/pdf',
};

/** Derive an accepted asset MIME type from a filename's extension, or `undefined` if unrecognized. */
const assetContentTypeForFilename = (filename: string): string | undefined => {
  const dot = filename.lastIndexOf('.');
  if (dot < 0) {
    return undefined;
  }

  return ASSET_CONTENT_TYPE_BY_EXTENSION[filename.slice(dot + 1).toLowerCase()];
};

/**
 * Fields for updating an asset via {@link APIClient.updateAsset}. At least one must be provided;
 * file bytes cannot be changed. `parent_folder_id` is tri-state: omit to keep the current parent,
 * `null` to move to the root, or a folder id to move it into that folder.
 */
export type AssetUpdate = {
  name?: string;
  parent_folder_id?: number | null;
};

/** Definition for creating an asset folder via {@link APIClient.createAssetFolder}. */
export type AssetFolderInput = {
  /** The folder's display name (required). */
  name: string;
  /** Parent folder id. Omit for the root. */
  parent_folder_id?: number;
};

/**
 * Fields for updating an asset folder via {@link APIClient.updateAssetFolder}. At least one must
 * be provided. `parent_folder_id` is tri-state: omit to keep the current parent, `null` to move to
 * the root, or a folder id to move it into that folder.
 */
export type AssetFolderUpdate = {
  name?: string;
  parent_folder_id?: number | null;
};

/** A single row of collection data — an arbitrary flat object. */
export type CollectionRow = Record<string, any>;

/**
 * Definition for creating a collection via {@link APIClient.createCollection}.
 * Provide inline `data` **or** a source `url`, not both.
 */
export type CollectionInput = {
  /** The collection's name (required). */
  name: string;
  /** Inline row data. Mutually exclusive with `url`. */
  data?: CollectionRow[];
  /** Source URL to import rows from (CSV/JSON/Google Sheet). Mutually exclusive with `data`. */
  url?: string;
  /**
   * The field that holds each row's unique key, like `sku`. A collection needs one to write,
   * delete or read rows by key. Each row needs a unique, non-empty string or number in it.
   */
  key_field?: string;
  /**
   * A field that marks a row for deletion, like `deleted`. A row that sets it to `true` (or the
   * text `true`, `1` or `yes`) is left out of the collection, and in a write or a synced file it
   * deletes the row with its key. It can't be the same as `key_field`.
   */
  delete_field?: string;
};

/**
 * Fields for updating a collection via {@link APIClient.updateCollection}. Any subset may be
 * provided; `data` and `url` are mutually exclusive.
 *
 * `key_field` and `delete_field` sent without `data` or `url` change only those fields. When
 * either changes, the API queues the change as a write and responds `202` with `{ collection,
 * write }` (read the write with {@link APIClient.getCollectionWrite}); sent as they already are,
 * it responds `200` and queues nothing.
 */
export type CollectionUpdate = {
  name?: string;
  data?: CollectionRow[];
  url?: string;
  /** The field that holds each row's unique key, like `sku`. An empty string removes it. */
  key_field?: string;
  /**
   * A field that marks a row for deletion, like `deleted`; setting it deletes the rows it already
   * marks. It can't be the same as `key_field`. An empty string removes it.
   */
  delete_field?: string;
};

/**
 * Options for {@link APIClient.getCollectionContent}. Without any, the API returns the whole
 * collection, as before. `keys` reads rows by key; `cursor` and `limit` read one page of rows.
 * Either way the API returns `{ rows: [...], next_cursor? }` instead of the whole collection.
 */
export type CollectionContentOptions = {
  /**
   * Keys of the rows to read. The collection needs a key field. Rows come back in the order of
   * `keys`, and keys that match no row are left out. Each key is sent as its own `keys`
   * parameter, so a key may hold a comma when you pass more than one. When `keys` is set the
   * API ignores `cursor` and `limit`. An empty list (or one holding only empty strings) throws
   * a `MissingParamError` instead of sending a request.
   */
  keys?: string[];
  /** The `next_cursor` from the previous page. Leave it out to read the first page. */
  cursor?: string;
  /** Rows per page, 1–1000. Defaults to 1000. A page holds up to 4 MB, so it can hold fewer. */
  limit?: number;
};

/**
 * The rows {@link APIClient.getCollectionRows} reads, in collection order (or in the order of
 * `keys`). When the read asked for a page (`cursor` or `limit`), `next_cursor` holds the
 * `cursor` for the next page; it's absent on the last page, on reads by key and on whole reads.
 * It's a property of the array, so copying the rows into a new array or into JSON leaves it out.
 */
export type CollectionRows = CollectionRow[] & { next_cursor?: string };

/** Options for {@link APIClient.getCollectionSyncRejects}. */
export type CollectionSyncRejectsOptions = {
  /** The `next_cursor` from the previous page. Leave it out to read the first page. */
  cursor?: string;
  /** Rejected rows per page, 1–1000. Defaults to 100. */
  limit?: number;
};

/**
 * Credentials for a collection source. Which fields are needed depends on the source's
 * `provider`. The API encrypts them and never returns them.
 */
export type CollectionSourceCredentials = {
  /** `s3`: the access key id of an AWS user that can list and read the bucket. */
  access_key_id?: string;
  /** `s3`: the secret access key that goes with `access_key_id`. */
  secret_access_key?: string;
  /** `gcs`: the JSON key file Google issues for a service account, as a string. */
  service_account_key?: string;
  /**
   * `azure`: a SAS URL for the container on `blob.core.windows.net` that grants read and list
   * (`sp=rl`). The API takes the container from it, so an `azure` source sends no `bucket`.
   */
  sas_url?: string;
};

/** Definition for connecting a collection source via {@link APIClient.createCollectionSource}. */
export type CollectionSourceInput = {
  /** A name that helps you recognize the source (required). */
  name: string;
  /** The storage service the bucket is in. */
  provider: 's3' | 'gcs' | 'azure';
  /** The S3 or Cloud Storage bucket. An `azure` source takes its container from `credentials.sas_url`. */
  bucket?: string;
  /** A folder in the bucket. When set, only files under it are read, and a write's `path` is relative to it. */
  prefix?: string;
  /** The bucket's AWS region, like `us-east-1` (required for `s3`). */
  region?: string;
  /** The credentials that list and read the bucket. See {@link CollectionSourceCredentials}. */
  credentials: CollectionSourceCredentials;
};

/** Definition for a collection's sync via {@link APIClient.setCollectionSync}. */
export type CollectionSyncInput = {
  /** The `id` of the source to read files from (required). */
  source_id: string;
  /**
   * The folder to watch, relative to the source's own prefix, like `daily/`. Leave it out to
   * watch every file the source can read.
   */
  prefix?: string;
  /** How often the folder is checked for new or changed files, in hours, 1–24. Defaults to 1. */
  poll_hours?: number;
};

/**
 * A write to a collection via {@link APIClient.submitCollectionWrite}. Send the rows one way:
 * inline `data`, a file at a `url`, or a file in a collection source with `source_id` and `path`.
 */
export type CollectionWriteInput = {
  /** The rows to write. Each row holds the collection's key field. */
  data?: CollectionRow[];
  /** The `http` or `https` URL of a CSV or JSON file of rows, like a signed URL to your own storage. */
  url?: string;
  /** The `id` of the collection source that holds the file. Goes with `path`. */
  source_id?: string;
  /** The file's path, relative to the source's prefix, like `daily/products.csv`. Goes with `source_id`. */
  path?: string;
};

/**
 * An email-suppression category for the ESP (deliverability) endpoints.
 *
 * {@link APIClient.getSuppressions} takes all four.
 * {@link APIClient.createSuppression}, {@link APIClient.deleteSuppression} and
 * {@link APIClient.getDomainSuppressions} take only `bounces` or `spam_reports`; the API answers
 * `400` for `blocks` and `invalid_emails` there.
 */
export type SuppressionType = 'blocks' | 'bounces' | 'spam_reports' | 'invalid_emails';

/** Options for {@link APIClient.getSuppressions} (offset-based). */
export type SuppressionsOptions = {
  /** Page size, 1–1000. Defaults to 100. */
  limit?: number;
  /** Number of records to skip. Defaults to 0. */
  offset?: number;
  /** Filter to a single email address. */
  email?: string;
  /** Filter to a single sending domain. */
  domain?: string;
};

/** Options for {@link APIClient.getDomainSuppressions} (cursor-based). */
export type DomainSuppressionsOptions = {
  /** Page size, 1–1000. Defaults to 100. */
  limit?: number;
  /** Filter to a single email address. */
  email?: string;
  /** Pagination cursor returned as `next` by a previous page. */
  start?: string;
};

/** Definition for creating a reporting webhook via {@link APIClient.createReportingWebhook}. */
export type ReportingWebhookInput = {
  /** The destination URL that events are POSTed to (required). */
  endpoint: string;
  /** The event types to send (e.g. `drafted`, `sent`, `delivered`, `opened`, `clicked`, `bounced`). */
  events: string[];
  /** Display name (≤190 characters). */
  name?: string;
  /** When `true`, send an event for every occurrence rather than de-duplicating. */
  full_resolution?: boolean;
  /** When `true`, include message content in the event payloads. */
  with_content?: boolean;
  /** When `true`, create the webhook in a disabled state. */
  disabled?: boolean;
};

/** Fields for updating a reporting webhook via {@link APIClient.updateReportingWebhook}. Any subset may be provided. */
export type ReportingWebhookUpdate = {
  endpoint?: string;
  events?: string[];
  name?: string;
  full_resolution?: boolean;
  with_content?: boolean;
  disabled?: boolean;
};

/** A snippet definition for {@link APIClient.createSnippet} / {@link APIClient.updateSnippet}. */
export type SnippetInput = {
  /** The snippet's unique name/key. */
  name: string;
  /** The snippet's value (may contain Liquid). */
  value: string;
};

/** Options for {@link APIClient.getSenderIdentities}. */
export type SenderIdentitiesOptions = PaginationOptions & {
  /** Sort direction. Defaults to `asc`. */
  sort?: SortDirection;
  /**
   * Filter by hidden status: `true` returns only hidden senders, `false` only
   * visible ones. Omit to return all.
   */
  hidden?: boolean;
};

/** Options for {@link APIClient.getMessages}. */
export type MessagesOptions = PaginationOptions & {
  /** Return only drafts (`true`) or exclude them (default). */
  drafts?: boolean;
  /** Filter to deliveries with this metric (e.g. `delivered`, `opened`, `bounced`). */
  metric?: string;
  /** Scope to a single channel. */
  type?: MetricType;
  /** Scope to a single campaign. */
  campaign_id?: string | number;
  /** Scope to a single campaign action. */
  action_id?: string | number;
  /** Scope to a single newsletter. */
  newsletter_id?: string | number;
  /** Scope to a single transactional message. */
  transactional_id?: string | number;
  /** Scope to a single broadcast trigger (requires `campaign_id`). */
  trigger_id?: string | number;
  /** Scope to a single template. */
  template_id?: string | number;
  /** Scope to a single content id. */
  content_id?: string | number;
  /** Only include deliveries after this Unix timestamp (seconds). */
  start_ts?: number;
  /** Only include deliveries before this Unix timestamp (seconds). */
  end_ts?: number;
  /** Include the related campaigns/actions/newsletters/contents in the response. */
  associations?: boolean;
  /** Include tracked responses on each delivery. */
  get_tracked_responses?: boolean;
};

/** Options for {@link APIClient.getMessage}. */
export type MessageOptions = {
  /** Include the archived message content (rate-limited). */
  archived_message?: boolean;
  /** Include the related campaign/action/newsletter/content in the response. */
  associations?: boolean;
  /** Include tracked responses on the delivery. */
  get_tracked_responses?: boolean;
};

/** What an import loads. `geoset` imports geofences into a geofence set. */
export type ImportType = 'people' | 'event' | 'object' | 'relationship' | 'device' | 'geoset';

/** Which records an import processes. */
export type ImportProcessScope = 'all' | 'only_existing' | 'only_new';

/** Definition for creating an import via {@link APIClient.createImport}. */
export type ImportInput = {
  /** URL of the CSV file to import (required). For `geoset` imports, the URL of the CSV, GeoJSON, or GeoJSONL file of geofences you want to import. */
  data_file_url: string;
  /** What the file loads (required). */
  type: ImportType;
  /** Which identifier the CSV keys rows by. `id`/`email` for people, events & devices; `id`/`email`/`cio_id` for relationships. The API requires it for every type except `object` and `geoset`, and refuses it for `geoset` imports. */
  identifier?: 'id' | 'email' | 'cio_id';
  /** Object type id — required when `type` is `object`. */
  object_type_id?: string | number;
  /** Display name. The API requires it, and {@link APIClient.createImport} throws a `MissingParamError` before sending when it is missing or an empty string. */
  name?: string;
  /** Description of the import. */
  description?: string;
  /** For people imports: which profiles to process. Mutually exclusive with `data_to_process`. The API refuses it for device and `geoset` imports. */
  people_to_process?: ImportProcessScope;
  /** For object/relationship imports: which records to process. Mutually exclusive with `people_to_process`. The API refuses it for device and `geoset` imports. */
  data_to_process?: ImportProcessScope;
  /**
   * The ID of the geofence set you want to import geofences into. Required when `type` is `geoset`.
   * The set must already exist in your workspace. Customer.io doesn't check the set when it accepts your request,
   * so a request with an ID that doesn't match a set still succeeds, and the import fails afterward with an error
   * that the geoset doesn't exist. Look up the import with {@link APIClient.getImport} to confirm that it succeeded.
   */
  geoset_id?: string;
  /**
   * For `geoset` imports: how the import treats geofences that are already in the set. Defaults to `merge`.
   * `merge` adds new geofences and updates existing ones. `replace` replaces all the geofences already in the set
   * with the ones you import. In both modes, a geofence with an `external_id` that matches an existing geofence
   * updates that geofence in every set it belongs to.
   */
  geoset_mode?: 'merge' | 'replace';
};

/** A single attribute-metadata update for {@link APIClient.batchUpdateAttributes}. */
export type DataIndexAttribute = {
  /** The attribute name (required). */
  name: string;
  /** A human-readable description. */
  description?: string;
  /** Scope the attribute to an object type. */
  object_type_id?: number;
  /** Whether the attribute is a relationship attribute. */
  is_relationship?: boolean;
  /** Scope the attribute to an event. */
  event_name?: string;
  /** Privacy level (requires the sensitive-attributes feature). */
  privacy_level?: number;
};

/** A single event-metadata update for {@link APIClient.batchUpdateEvents}. */
export type DataIndexEvent = {
  /** The event name (required). */
  name: string;
  /** A human-readable description. */
  description?: string;
};

/** A kind of change, for filtering audit log entries with `action`. */
export type AuditLogAction = 'created' | 'updated' | 'deleted';

/** Options for {@link APIClient.listAccountAuditLogs}. Also accepted by {@link APIClient.listAuditLogs}. */
export type AccountAuditLogsOptions = {
  /** The number of entries to return, up to 100. Defaults to 20. */
  limit?: number;
  /** `desc` (default) returns the newest entries first. Use `asc` with `cursor` to poll for new entries. */
  sort_order?: SortDirection;
  /**
   * An audit log entry `id`: returns the entries after it with `sort_order: 'asc'`, or before it
   * with `desc`. Pass `pagination.next_cursor` from the previous page to get the next one.
   */
  cursor?: number;
  /** Only entries for actions taken by this team member. */
  user_id?: number;
  /** Only entries for actions taken by this service account. */
  service_account_id?: number;
  /** Only entries from IP addresses that start with this value. */
  ip_addr?: string;
  /** Only entries at or after this time, in RFC 3339 format (e.g. `2026-11-01T00:00:00Z`). */
  start_time?: string;
  /** Only entries at or before this time, in RFC 3339 format. */
  end_time?: string;
  /** Only entries for one kind of object, as named in each entry's `object_type` (e.g. `Segment`). */
  object_type?: string;
  /** Only entries for one object. Requires `object_type`. */
  object_id?: string;
  /** Only entries for one kind of change. Requires `object_type` or `object_id`. */
  action?: AuditLogAction;
  /** Only entries where this field changed. Requires `object_type` or `object_id`. */
  attribute_name?: string;
};

/** Options for {@link APIClient.listAuditLogs}. */
export type AuditLogsOptions = AccountAuditLogsOptions & {
  /** Only entries for the actions in one automation. Requires `object_type: 'CampaignAction'`. */
  campaign_id?: number;
  /** Only API-triggered broadcasts, or everything but them. Requires `object_type: 'Campaign'`. */
  campaign_type?: 'triggered_broadcast' | 'exclude_triggered_broadcast';
};

/** The device platforms a live notification can run on. */
export type LiveNotificationPlatform = 'ios' | 'android';

/**
 * The person to start a live notification for: exactly one of `id`, `email`, `phone` or
 * `cio_id`. `cio_id` is the unique identifier Customer.io sets for the profile, like `03000001`,
 * without the `cio_` prefix that other endpoints use; the API answers `400` for a prefixed value.
 * `internal` is the older name for `cio_id` and still works. The person must already exist;
 * anonymous profiles can't be targeted.
 */
export type LiveNotificationIdentifiers =
  | { id: string }
  | { email: string }
  | { phone: string }
  | { cio_id: string }
  | { internal: string };

/** The alert shown with a live notification start, update or end. */
export type LiveNotificationAlert = {
  /** The alert title. */
  title: string;
  /** The alert body. */
  body: string;
  /** The sound to play. */
  sound?: string;
};

/** The push sent with a live notification start, update or end. */
export type LiveNotificationPushPayload = {
  /** The alert to show. When present, it needs both a `title` and a `body`. */
  alert?: LiveNotificationAlert;
};

/** The activity to start via {@link APIClient.startLiveNotification}. */
export type StartLiveNotificationInput = {
  /** The person to start the activity for (required). See {@link LiveNotificationIdentifiers}. */
  identifiers: LiveNotificationIdentifiers;
  /**
   * The reverse-DNS identifier of the activity type, like `io.customer.livenotifications.segments`
   * (required). It must match a type your app registered with the SDK.
   */
  notification_type: string;
  /**
   * Static fields used to create the activity, like an order number (required, at least one field).
   * On iOS they can't change after start. The shape depends on `notification_type`.
   */
  attributes: Record<string, any>;
  /**
   * The initial dynamic content the device renders (required, at least one field). Send the
   * complete state on every call. Date fields are epoch seconds.
   */
  content_state: Record<string, any>;
  /** The device token of the device to start the activity on. */
  device_id?: string;
  /** The device platform. */
  platform?: LiveNotificationPlatform;
  /**
   * The app to start the activity on: a bundle ID on iOS or a package name on Android. Only matters
   * when your workspace has more than one app; omit it to target the default app.
   */
  app_identifier?: string;
  /** The alert shown when the activity starts. Required for iOS. */
  push_payload?: LiveNotificationPushPayload;
  /** A link to open when the person taps the activity. */
  deep_link?: string;
  /**
   * A unix timestamp (in seconds) for when Customer.io marks the activity `expired`, up to 8 hours
   * in the future. After that, Customer.io doesn't send any more updates or ends for the activity.
   * The expiration doesn't change or remove anything on the person's phone: to tell an iPhone when
   * the content is out of date, use `stale_date`. If you omit it, or send `0` or a time in the past,
   * the activity expires 8 hours after it starts.
   */
  expiration?: number;
  /**
   * A unix timestamp (in seconds) for when the activity's content goes out of date on an iPhone,
   * like when a delivery should have arrived. It must be in the future, and no more than 8 hours
   * away. At about that time, iOS tells your app's widget, and your widget chooses what to show.
   * Set it at least a few minutes ahead, because an iPhone doesn't show an activity that arrives
   * after its `stale_date`. Android ignores this field. The API answers `400` for a negative value,
   * one more than 8 hours in the future (a timestamp in milliseconds, for example), or one that
   * isn't in the future.
   */
  stale_date?: number;
};

/** The new content for a running activity, via {@link APIClient.updateLiveNotification}. */
export type UpdateLiveNotificationInput = {
  /** The activity's instance ID, returned when you started it (required). */
  instance_id: string;
  /**
   * The complete new content state. Send every field, not just the ones that changed: partial
   * updates aren't supported. Date fields are epoch seconds.
   */
  content_state: Record<string, any>;
  /** Static activity fields, for renderers that need them alongside the content state. */
  attributes?: Record<string, any>;
  /** The alert to show with the update. Omit it for a silent update. */
  push_payload?: LiveNotificationPushPayload;
  /** A link to open when the person taps the activity. */
  deep_link?: string;
  /**
   * A unix timestamp (in seconds) for when the new content goes out of date on an iPhone, up to 8
   * hours in the future. At about that time, iOS tells your app's widget, and your widget chooses
   * what to show. If the time has already passed, the content is out of date as soon as it
   * arrives. An update without `stale_date` clears the earlier one, so send it with every update.
   * Android ignores this field. The API answers `400` for a negative value or one more than 8
   * hours in the future (a timestamp in milliseconds, for example).
   */
  stale_date?: number;
};

/** The activity to end via {@link APIClient.endLiveNotification}. */
export type EndLiveNotificationInput = {
  /** The activity's instance ID, returned when you started it (required). */
  instance_id: string;
  /** The final content state to show before the activity ends. Defaults to the last state you sent. */
  content_state?: Record<string, any>;
  /** Static activity fields, for renderers that need them alongside the content state. */
  attributes?: Record<string, any>;
  /** The alert to show with the end. Omit it for a silent end. */
  push_payload?: LiveNotificationPushPayload;
  /** A link to open when the person taps the activity. */
  deep_link?: string;
  /**
   * A unix timestamp (in seconds) for when iOS removes the ended activity from the Lock Screen, up
   * to 4 hours in the future. Send `0` or a time in the past to remove it right away. If you leave
   * it out, iOS decides when to remove it, and it can stay for up to 4 hours. Android ignores this
   * field. The API answers `400` for a negative value or one more than 4 hours in the future (a
   * timestamp in milliseconds, for example).
   */
  dismissal_date?: number;
};

type APIDefaults = RequestDefaults & { region: Region; url?: string; retry?: Partial<RetryOptions> };

type Recipients = Record<string, unknown>;

/**
 * How fast people enter a broadcast, for {@link BroadcastTriggerOptions.rate_limit}. The API
 * refuses any other key.
 */
export type BroadcastRateLimit = {
  /** The most people who enter the broadcast in each `period`, from 1 to 10000000. */
  rate: number;
  /** The length of each period. */
  period: 'minute' | 'hour' | 'day';
  /**
   * `true` (the API's default) lets people in at an even pace across the period, in steps of a
   * minute or more; `false` lets the whole `rate` in at the start of each period.
   */
  spread?: boolean;
};

/**
 * Optional trigger fields for {@link APIClient.triggerBroadcast}: when to send, when unsent
 * messages expire, how fast people enter, and a filter that narrows the recipients. They're sent
 * at the top level of the trigger request, next to `data` and the recipient fields. All but
 * `filter` work with every recipient form, the broadcast's saved recipients included.
 */
export type BroadcastTriggerOptions = {
  /**
   * Unix timestamp in seconds to send at. Omit it or pass `0` to send right away. The API refuses
   * a timestamp more than 5 minutes in the past, or one in milliseconds. `ids`, `emails`,
   * `phones`, `per_user_data` and `data_file_url` fix the audience when you make the request; a
   * segment `recipients` filter is evaluated when the send fires. A scheduled trigger can be
   * cancelled with {@link APIClient.cancelBroadcastTrigger} until it fires.
   */
  scheduled_at?: number;
  /**
   * Seconds after the send starts past which messages that haven't gone out yet are discarded
   * instead of delivered late, up to 2592000 (30 days). Omit it or pass `0` for no expiry, or for
   * 30 days when `rate_limit` is set. The window starts at `scheduled_at` when the send is
   * scheduled, otherwise when the API receives the request. Messages already handed to a
   * delivery provider are not recalled.
   */
  expires_after?: number;
  /**
   * Lets people enter the broadcast at a fixed rate instead of all at once. For a broadcast with
   * one message this is the send rate; later messages in a longer workflow follow its steps and
   * can go out faster. The audience is fixed on the first run, and without `expires_after` the
   * send expires after 30 days. See {@link BroadcastRateLimit}.
   */
  rate_limit?: BroadcastRateLimit;
  /**
   * Narrows the audience to the people who also match this filter, e.g. only the listed people
   * who have a device (`{ device_attribute: { field: 'id', operator: FilterOperator.Exists } }`).
   * It needs an audience to narrow: a segment `recipients` filter or a non-empty `ids`, `emails`,
   * `phones`, `per_user_data` or `data_file_url`. The API refuses it with none (the broadcast's
   * saved recipients can't be narrowed) and refuses an empty filter. It is checked when the send
   * fires, and every listed identifier is still looked up first, so it doesn't raise the list
   * limits. See {@link BroadcastTriggerFilter}.
   */
  filter?: BroadcastTriggerFilter;
};

/**
 * How fast a repeatable send trigger sends, for {@link NewsletterTriggerOptions.rate_limit}. The
 * API refuses any other key.
 */
export type NewsletterRateLimit = {
  /** The most people who get the message in each `period`, from 1 to 10000000. */
  rate: number;
  /** The length of each period. */
  period: 'minute' | 'hour' | 'day';
  /**
   * `true` (the API's default) sends at an even pace across the period, once a minute or less
   * often; `false` sends the whole `rate` at the start of each period.
   */
  spread?: boolean;
};

/**
 * Optional trigger fields for {@link APIClient.triggerNewsletter}: when the trigger sends, when
 * it expires, how fast it sends, and a filter that narrows the audience. They're sent at the top
 * level of the trigger request, next to `data` and the recipient fields. Left out, the trigger
 * uses the expiry and the rate limit of the repeatable send.
 */
export type NewsletterTriggerOptions = {
  /**
   * The Unix timestamp, in seconds, when the trigger sends. Omit it or pass `0` to send
   * immediately. The API refuses a timestamp more than 5 minutes in the past. `ids`, `emails`,
   * `phones`, `per_user_data` and `data_file_url` set the audience when the API receives the
   * request; a `recipients` filter sets the audience when the trigger sends. With no audience,
   * the API copies the conditions of the repeatable send when it receives the request, and a
   * later change to those conditions does not change the trigger. Cancel the trigger with
   * {@link APIClient.cancelNewsletterTrigger}.
   */
  scheduled_at?: number;
  /**
   * The number of seconds after the send starts that the trigger expires, up to 2592000
   * (30 days). Omit it or pass `0` to use the expiry of the repeatable send. If the repeatable
   * send has no expiry and the trigger is paced (by `rate_limit` or the repeatable send's rate
   * limit), the trigger expires after 30 days; otherwise it does not expire. When a trigger
   * expires, the messages it did not send are discarded. The window starts at `scheduled_at`, or
   * when the API receives the request.
   */
  expires_after?: number;
  /**
   * Sends to the audience at a fixed rate, not all at the same time. Omit it to use the rate
   * limit of the repeatable send. A paced trigger counts toward the cap of unfinished triggers
   * until it sends to everyone, expires, or is cancelled. If the repeatable send uses the Daily
   * ramp rate limit, the API refuses the trigger with a `422`. See {@link NewsletterRateLimit}.
   */
  rate_limit?: NewsletterRateLimit;
  /**
   * Limits the audience to the people who also match one or more conditions, e.g. only the
   * listed people who have a device (`{ device_attribute: { field: 'id', operator:
   * FilterOperator.Exists } }`). Checked when the trigger sends. Send it with a `recipients`
   * filter, a non-empty `ids`, `emails`, `phones` or `per_user_data` list, or `data_file_url`;
   * otherwise the API refuses the trigger with a `422`. Every listed identifier is still looked
   * up first, so it does not raise the list limits. See {@link BroadcastTriggerFilter}.
   */
  filter?: BroadcastTriggerFilter;
};

// A whole collection comes back as one JSON row per line. An empty one comes
// back empty or as `null`.
const parseCollectionLines = (body: string): CollectionRows => {
  const rows: CollectionRows = [];

  body.split('\n').forEach((line, index) => {
    if (line.trim() === '') {
      return;
    }

    try {
      rows.push(JSON.parse(line));
    } catch (error) {
      throw new Error(`Unable to parse collection row on line ${index + 1}. Error: ${error}`);
    }
  });

  return rows.length === 1 && rows[0] === null ? [] : rows;
};

// A page by key or cursor comes back as `{ rows, next_cursor? }`.
const parseCollectionPage = (body: string): CollectionRows => {
  let page: { rows?: CollectionRow[] | null; next_cursor?: string };

  try {
    page = JSON.parse(body);
  } catch (error) {
    throw new Error(`Unable to parse JSON. Error: ${error} \nBody:\n ${body}`);
  }

  const rows: CollectionRows = [...(page?.rows ?? [])];

  if (page?.next_cursor) {
    rows.next_cursor = page.next_cursor;
  }

  return rows;
};

const BROADCAST_TRIGGER_OPTION_FIELDS = ['scheduled_at', 'expires_after', 'rate_limit', 'filter'] as const;

type BroadcastsAllowedRecipientFieldsKeys = keyof typeof BROADCASTS_ALLOWED_RECIPIENT_FIELDS;

/**
 * Metric to scope a delivery export to. Pass via the `options.metric` field
 * of {@link APIClient.createDeliveriesExport}.
 */
export enum DeliveryExportMetric {
  Created = 'created',
  Attempted = 'attempted',
  Sent = 'sent',
  Delivered = 'delivered',
  Opened = 'opened',
  Clicked = 'clicked',
  Converted = 'converted',
  Bounced = 'bounced',
  Spammed = 'spammed',
  Unsubscribed = 'unsubscribed',
  Dropped = 'dropped',
  Failed = 'failed',
  Undeliverable = 'undeliverable',
}

/**
 * Optional filters for {@link APIClient.createDeliveriesExport}.
 */
export type DeliveryExportRequestOptions = {
  /** Inclusive start of the window, as a Unix timestamp (seconds). */
  start?: number;
  /** Inclusive end of the window, as a Unix timestamp (seconds). */
  end?: number;
  /** Specific delivery attributes to include in the export. */
  attributes?: string[];
  /** Filter to a single delivery metric. See {@link DeliveryExportMetric}. */
  metric?: DeliveryExportMetric;
  /** When `true`, include draft messages. Defaults to `false`. */
  drafts?: boolean;
  /** Restrict the export to one message template (content) of the one-time send. */
  template_id?: number;
};

/**
 * The one campaign, action or transactional message whose deliveries
 * {@link APIClient.createMessageDeliveriesExport} exports. Set exactly one id.
 */
export type MessageDeliveriesExportScope =
  | {
      /** The id of the campaign (automation) to export deliveries from. */
      campaign_id: number;
      action_id?: never;
      transactional_message_id?: never;
    }
  | {
      /** The id of the campaign action to export deliveries from. */
      action_id: number;
      campaign_id?: never;
      transactional_message_id?: never;
    }
  | {
      /** The id of the transactional message to export deliveries from. */
      transactional_message_id: number;
      campaign_id?: never;
      action_id?: never;
    };

/**
 * Optional filters for {@link APIClient.createMessageDeliveriesExport}: the
 * {@link DeliveryExportRequestOptions} filters other than `template_id`.
 */
export type MessageDeliveriesExportOptions = Omit<DeliveryExportRequestOptions, 'template_id'>;

const MESSAGE_DELIVERIES_EXPORT_SCOPE_FIELDS = ['campaign_id', 'action_id', 'transactional_message_id'] as const;

const BROADCASTS_ALLOWED_RECIPIENT_FIELDS = {
  ids: ['ids', 'id_ignore_missing'],
  emails: ['emails', 'email_ignore_missing', 'email_add_duplicates'],
  per_user_data: [
    'per_user_data',
    'id_ignore_missing',
    'email_ignore_missing',
    'email_add_duplicates',
    'phone_ignore_missing',
    'phone_add_duplicates',
  ],
  data_file_url: [
    'data_file_url',
    'id_ignore_missing',
    'email_ignore_missing',
    'email_add_duplicates',
    'phone_ignore_missing',
    'phone_add_duplicates',
  ],
  phones: ['phones', 'phone_ignore_missing', 'phone_add_duplicates'],
};

const filterRecipientsDataForField = (recipients: Recipients, field: BroadcastsAllowedRecipientFieldsKeys) => {
  return BROADCASTS_ALLOWED_RECIPIENT_FIELDS[field].reduce<Record<string, unknown>>((obj, field) => {
    if (!!recipients[field]) {
      obj[field] = recipients[field];
    }
    return obj;
  }, {});
};

// The trigger request body shared by broadcast and repeatable send (newsletter) triggers: `data`,
// then the recipient fields, then the trigger options, each left out when not set.
const buildTriggerPayload = (
  data: RequestData,
  recipients: Recipients | undefined,
  options: BroadcastTriggerOptions | NewsletterTriggerOptions | undefined,
) => {
  let payload: Record<string, unknown> = {};

  if (data != null && Object.keys(data).length > 0) {
    payload.data = data;
  }

  if (recipients != null && Object.keys(recipients).length > 0) {
    let customRecipientField = (
      Object.keys(BROADCASTS_ALLOWED_RECIPIENT_FIELDS) as BroadcastsAllowedRecipientFieldsKeys[]
    ).find((field) => recipients[field]);

    if (customRecipientField) {
      payload = Object.assign(payload, filterRecipientsDataForField(recipients, customRecipientField));
    } else {
      payload.recipients = recipients;
    }
  }

  if (options != null) {
    BROADCAST_TRIGGER_OPTION_FIELDS.forEach((field) => {
      if (options[field] != null) {
        payload[field] = options[field];
      }
    });
  }

  return payload;
};

/**
 * Client for the Customer.io App API.
 *
 * Authenticates with a bearer App API key. Use this client to send
 * transactional messages, trigger broadcasts, look up customers, and
 * manage exports.
 *
 * Every method rejects with a {@link CustomerIORequestError} when the API
 * returns a non-2xx status.
 *
 * @example
 * ```ts
 * import { APIClient, RegionUS, SendEmailRequest } from 'customerio-node';
 *
 * const api = new APIClient(appKey, { region: RegionUS });
 * await api.sendEmail(new SendEmailRequest({
 *   to: 'a@example.com',
 *   identifiers: { email: 'a@example.com' },
 *   transactional_message_id: 'welcome',
 * }));
 * ```
 */
export class APIClient {
  appKey: BearerAuth;
  defaults: APIDefaults;
  request: Request;
  apiRoot: string;

  /**
   * @param appKey Your Customer.io App API bearer token.
   * @param defaults Optional overrides. Use `region` to select {@link RegionUS} or {@link RegionEU},
   *   `url` to point at a custom host, `timeout` (ms, default `10000`), or any other fetch
   *   {@link RequestDefaults} field — notably `dispatcher` (an undici `Agent` / `ProxyAgent`) for
   *   proxies, custom TLS, or connection keep-alive.
   * @throws If `region` is provided and is not a {@link Region} instance.
   */
  constructor(appKey: BearerAuth, defaults: Partial<APIDefaults> = {}) {
    if (defaults.region && !(defaults.region instanceof Region)) {
      throw new Error('region must be one of Regions.US or Regions.EU');
    }

    this.appKey = appKey;
    this.defaults = { ...defaults, region: defaults.region || RegionUS };
    // `region`/`url` are SDK concerns (they select the host); strip them so the
    // transport receives only fetch init. `retry` is handled by `Request`.
    const { region: _region, url: _url, ...requestDefaults } = this.defaults;
    this.request = new Request(this.appKey, requestDefaults);

    this.apiRoot = this.defaults.url ? this.defaults.url : this.defaults.region.apiUrl;
  }

  /**
   * Send a transactional email.
   *
   * @param req A constructed {@link SendEmailRequest} instance.
   * @returns The parsed JSON response body (includes delivery id).
   * @throws {Error} If `req` is not a {@link SendEmailRequest} instance.
   */
  sendEmail(req: SendEmailRequest) {
    if (!(req instanceof SendEmailRequest)) {
      throw new Error('"request" must be an instance of SendEmailRequest');
    }

    return this.request.post(`${this.apiRoot}/send/email`, req.message);
  }

  /**
   * Send a transactional push notification.
   *
   * @param req A constructed {@link SendPushRequest} instance.
   * @returns The parsed JSON response body.
   * @throws {Error} If `req` is not a {@link SendPushRequest} instance.
   */
  sendPush(req: SendPushRequest) {
    if (!(req instanceof SendPushRequest)) {
      throw new Error('"request" must be an instance of SendPushRequest');
    }

    return this.request.post(`${this.apiRoot}/send/push`, req.message);
  }

  /**
   * Send a transactional SMS.
   *
   * @param req A constructed {@link SendSMSRequest} instance.
   * @returns The parsed JSON response body.
   * @throws {Error} If `req` is not a {@link SendSMSRequest} instance.
   */
  sendSMS(req: SendSMSRequest) {
    if (!(req instanceof SendSMSRequest)) {
      throw new Error('"request" must be an instance of SendSMSRequest');
    }

    return this.request.post(`${this.apiRoot}/send/sms`, req.message);
  }

  /**
   * Send a transactional WhatsApp message.
   *
   * @param req A constructed {@link SendWhatsAppRequest} instance.
   * @returns The parsed JSON response body.
   * @throws {Error} If `req` is not a {@link SendWhatsAppRequest} instance.
   */
  sendWhatsApp(req: SendWhatsAppRequest) {
    if (!(req instanceof SendWhatsAppRequest)) {
      throw new Error('"request" must be an instance of SendWhatsAppRequest');
    }

    return this.request.post(`${this.apiRoot}/send/whatsapp`, req.message);
  }

  /**
   * Send a transactional inbox message.
   *
   * @param req A constructed {@link SendInboxMessageRequest} instance.
   * @returns The parsed JSON response body.
   * @throws {Error} If `req` is not a {@link SendInboxMessageRequest} instance.
   */
  sendInboxMessage(req: SendInboxMessageRequest) {
    if (!(req instanceof SendInboxMessageRequest)) {
      throw new Error('"request" must be an instance of SendInboxMessageRequest');
    }

    return this.request.post(`${this.apiRoot}/send/inbox_message`, req.message);
  }

  /**
   * Send a transactional in-app message.
   *
   * @param req A constructed {@link SendInAppRequest} instance.
   * @returns The parsed JSON response body.
   * @throws {Error} If `req` is not a {@link SendInAppRequest} instance.
   */
  sendInApp(req: SendInAppRequest) {
    if (!(req instanceof SendInAppRequest)) {
      throw new Error('"request" must be an instance of SendInAppRequest');
    }

    return this.request.post(`${this.apiRoot}/send/in_app`, req.message);
  }

  /**
   * Look up all people in your workspace with a matching email address.
   *
   * @param email Full email address. Will be URL-encoded.
   * @returns The parsed JSON response body (`{ results: [...] }`).
   * @throws {Error} If `email` is not a non-empty string.
   */
  getCustomersByEmail(email: string) {
    if (typeof email !== 'string' || isEmpty(email)) {
      throw new Error('"email" must be a string');
    }

    return this.request.get(`${this.apiRoot}/customers?email=${encodeURIComponent(email)}`);
  }

  /**
   * Trigger an API-triggered broadcast (campaign).
   *
   * `recipients` may contain one of the special fields `ids`, `emails`,
   * `per_user_data`, `data_file_url`, or `phones` (with associated `*_ignore_missing` /
   * `*_add_duplicates` flags); when present, that field's allowed
   * companions are forwarded and any other recipients fields are ignored.
   * Otherwise the entire `recipients` object is forwarded verbatim alongside
   * `data` (use this for segment-based recipients).
   *
   * `phones` lists phone numbers, matched to the `phone` attribute of people in the workspace;
   * include the country code. `phone_ignore_missing` skips numbers that match no one instead of
   * failing the trigger, and `phone_add_duplicates` sends to every person who holds a number
   * instead of failing the trigger. Both flags also apply to the `phone` key in `per_user_data`
   * and `data_file_url` entries, which is used only when the entry has no `id` or `email`.
   *
   * Both `data` and `recipients` are optional; omitting `recipients` sends the
   * broadcast to its configured recipients.
   *
   * Note that the parameters are positional: to pass `recipients` without
   * `data`, pass `undefined` for `data` — e.g.
   * `triggerBroadcast(1, undefined, { emails: ['user@example.com'] })`.
   * Passing the recipient selector as the second argument would send it as
   * liquid `data` and trigger the broadcast's configured recipients instead.
   *
   * `options` adds the trigger fields that aren't recipient selectors: a send time, an expiry, a
   * rate limit and a `filter` that narrows the recipients (see {@link BroadcastTriggerOptions}).
   * They're sent next to whichever recipient form you use; leaving `options` out sends the same
   * request as before. To set them without `data` or `recipients`, pass `undefined` for those, e.g.
   * `triggerBroadcast(1, undefined, undefined, { scheduled_at: 1796128200 })`.
   *
   * @param broadcastId The broadcast (campaign) id.
   * @param data Liquid `data` payload made available to the broadcast template.
   * @param recipients Recipient selector. See above.
   * @param options Optional send time, expiry, rate limit and recipient filter. See
   *   {@link BroadcastTriggerOptions}.
   * @returns The parsed JSON response body.
   */
  triggerBroadcast(
    broadcastId: string | number,
    data?: RequestData,
    recipients?: Recipients,
    options?: BroadcastTriggerOptions,
  ) {
    const payload = buildTriggerPayload(data, recipients, options);

    return this.request.post(`${this.apiRoot}/campaigns/${encodeURIComponent(broadcastId)}/triggers`, payload);
  }

  /**
   * List all exports in your workspace.
   *
   * @returns The parsed JSON response body (`{ exports: [...] }`).
   */
  listExports() {
    return this.request.get(`${this.apiRoot}/exports`);
  }

  /**
   * Get metadata for a specific export, including its status.
   *
   * @param id The export id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `id` is empty.
   */
  getExport(id: string | number) {
    if (isEmpty(id)) {
      throw new MissingParamError('id');
    }

    return this.request.get(`${this.apiRoot}/exports/${encodeURIComponent(id)}`);
  }

  /**
   * Get a time-limited download URL for an export.
   *
   * Only meaningful once {@link APIClient.getExport} reports the export as ready.
   *
   * @param id The export id.
   * @returns The parsed JSON response body (`{ url: "..." }`).
   * @throws {MissingParamError} If `id` is empty.
   */
  downloadExport(id: string | number) {
    if (isEmpty(id)) {
      throw new MissingParamError('id');
    }

    return this.request.get(`${this.apiRoot}/exports/${encodeURIComponent(id)}/download`);
  }

  /**
   * Start an export of people matching a filter.
   *
   * @param filters Filter expression (segment / attribute / and / or / not).
   * @param attributes Person attributes to include as extra columns in the export. Omit for the default columns.
   * @returns The parsed JSON response body, including the new export's id.
   * @throws {MissingParamError} If `filters` is `null` or `undefined`.
   */
  createCustomersExport(filters: Filter, attributes?: string[]) {
    if (filters == null) {
      throw new MissingParamError('filters');
    }

    return this.request.post(`${this.apiRoot}/exports/customers`, {
      filters,
      ...(attributes !== undefined && { attributes }),
    });
  }

  /**
   * Start an export of delivery telemetry for a given newsletter.
   *
   * @param newsletterId The newsletter id whose deliveries should be exported.
   * @param options Optional filters — see {@link DeliveryExportRequestOptions}.
   * @returns The parsed JSON response body, including the new export's id.
   * @throws {MissingParamError} If `newsletterId` is empty.
   */
  createDeliveriesExport(newsletterId: number, options?: DeliveryExportRequestOptions) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    return this.request.post(`${this.apiRoot}/exports/deliveries`, { newsletter_id: newsletterId, ...options });
  }

  /**
   * Start an export of delivery telemetry for one campaign, campaign action or
   * transactional message. Use {@link APIClient.createDeliveriesExport} for a
   * one-time send (newsletter).
   *
   * @param scope Exactly one of `campaign_id`, `action_id` or `transactional_message_id`. See {@link MessageDeliveriesExportScope}.
   * @param options Optional filters — see {@link MessageDeliveriesExportOptions}.
   * @returns The parsed JSON response body, including the new export's id.
   * @throws {MissingParamError} If `scope` has none of the three ids, or only empty ones.
   * @throws {Error} If `scope` sets more than one of the three ids.
   */
  createMessageDeliveriesExport(scope: MessageDeliveriesExportScope, options?: MessageDeliveriesExportOptions) {
    const fields = MESSAGE_DELIVERIES_EXPORT_SCOPE_FIELDS.filter((field) => !isEmpty(scope?.[field]));

    if (fields.length === 0) {
      throw new MissingParamError('scope');
    }

    if (fields.length > 1) {
      throw new Error('scope must set only one of campaign_id, action_id or transactional_message_id');
    }

    const [field] = fields;

    return this.request.post(`${this.apiRoot}/exports/deliveries`, { ...options, [field]: scope[field] });
  }

  /**
   * Get a person's attributes by identifier.
   *
   * @param id The person's identifier value.
   * @param idType Which identifier kind to look up by. Defaults to {@link IdentifierType.Id}.
   * @returns The parsed JSON response body (`{ customer: {...} }`).
   * @throws {MissingParamError} If `id` is empty.
   * @throws {Error} If `idType` is not a valid {@link IdentifierType}.
   */
  getAttributes(id: string | number, idType: IdentifierType = IdentifierType.Id) {
    if (isEmpty(id)) {
      throw new MissingParamError('id');
    }

    if (!isIdentifierType(idType)) {
      throw new Error('idType must be one of "id", "cio_id", "email", or "phone"');
    }

    return this.request.get(`${this.apiRoot}/customers/${encodeURIComponent(id)}/attributes?id_type=${idType}`);
  }

  /**
   * Look up a person's activities (events, attribute changes, message activity, …).
   *
   * @param customerId The person's identifier value.
   * @param options Optional filters/pagination. See {@link CustomerActivitiesOptions}.
   * @returns The parsed JSON response body (`{ activities: [...], next }`).
   * @throws {MissingParamError} If `customerId` is empty.
   * @throws {Error} If `options.idType` is provided and is not a valid {@link IdentifierType}.
   */
  getCustomerActivities(customerId: string | number, options: CustomerActivitiesOptions = {}) {
    if (isEmpty(customerId)) {
      throw new MissingParamError('customerId');
    }

    if (options.idType !== undefined && !isIdentifierType(options.idType)) {
      throw new Error('idType must be one of "id", "cio_id", "email", or "phone"');
    }

    const query = buildQueryString({
      id_type: options.idType,
      start: options.start,
      limit: options.limit,
      type: options.type,
      name: options.name,
    });

    return this.request.get(`${this.apiRoot}/customers/${encodeURIComponent(customerId)}/activities${query}`);
  }

  /**
   * Look up messages sent to a person.
   *
   * @param customerId The person's identifier value.
   * @param options Optional filters/pagination. See {@link CustomerMessagesOptions}.
   * @returns The parsed JSON response body (`{ messages: [...], next }`).
   * @throws {MissingParamError} If `customerId` is empty.
   * @throws {Error} If `options.idType` is provided and is not a valid {@link IdentifierType}.
   */
  getCustomerMessages(customerId: string | number, options: CustomerMessagesOptions = {}) {
    if (isEmpty(customerId)) {
      throw new MissingParamError('customerId');
    }

    if (options.idType !== undefined && !isIdentifierType(options.idType)) {
      throw new Error('idType must be one of "id", "cio_id", "email", or "phone"');
    }

    const query = buildQueryString({
      id_type: options.idType,
      start: options.start,
      limit: options.limit,
      start_ts: options.start_ts,
      end_ts: options.end_ts,
    });

    return this.request.get(`${this.apiRoot}/customers/${encodeURIComponent(customerId)}/messages${query}`);
  }

  /**
   * Look up a person's relationships to objects.
   *
   * @param customerId The person's identifier value.
   * @param options Optional pagination. See {@link PaginationOptions}.
   * @param idType Which identifier kind `customerId` is. Defaults to {@link IdentifierType.Id}, which is not sent.
   * @returns The parsed JSON response body (`{ cio_relationships: [...], next }`).
   * @throws {MissingParamError} If `customerId` is empty.
   * @throws {Error} If `idType` is not a valid {@link IdentifierType}.
   */
  getCustomerRelationships(
    customerId: string | number,
    options: PaginationOptions = {},
    idType: IdentifierType = IdentifierType.Id,
  ) {
    if (isEmpty(customerId)) {
      throw new MissingParamError('customerId');
    }

    if (!isIdentifierType(idType)) {
      throw new Error('idType must be one of "id", "cio_id", "email", or "phone"');
    }

    const query = buildQueryString({
      id_type: idType === IdentifierType.Id ? undefined : idType,
      start: options.start,
      limit: options.limit,
    });

    return this.request.get(`${this.apiRoot}/customers/${encodeURIComponent(customerId)}/relationships${query}`);
  }

  /**
   * Look up the segments a person belongs to.
   *
   * @param customerId The person's identifier value.
   * @param idType Which identifier kind `customerId` is. Defaults to {@link IdentifierType.Id}.
   * @returns The parsed JSON response body (`{ segments: [...] }`).
   * @throws {MissingParamError} If `customerId` is empty.
   * @throws {Error} If `idType` is not a valid {@link IdentifierType}.
   */
  getCustomerSegments(customerId: string | number, idType: IdentifierType = IdentifierType.Id) {
    if (isEmpty(customerId)) {
      throw new MissingParamError('customerId');
    }

    if (!isIdentifierType(idType)) {
      throw new Error('idType must be one of "id", "cio_id", "email", or "phone"');
    }

    const query = buildQueryString({ id_type: idType });

    return this.request.get(`${this.apiRoot}/customers/${encodeURIComponent(customerId)}/segments${query}`);
  }

  /**
   * Look up a person's subscription (topic) preferences.
   *
   * @param customerId The person's identifier value.
   * @param options Optional identifier kind and localization. See {@link CustomerSubscriptionPreferencesOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `customerId` is empty.
   * @throws {Error} If `options.idType` is provided and is not a valid {@link IdentifierType}.
   */
  getCustomerSubscriptionPreferences(
    customerId: string | number,
    options: CustomerSubscriptionPreferencesOptions = {},
  ) {
    if (isEmpty(customerId)) {
      throw new MissingParamError('customerId');
    }

    if (options.idType !== undefined && !isIdentifierType(options.idType)) {
      throw new Error('idType must be one of "id", "cio_id", "email", or "phone"');
    }

    const query = buildQueryString({ id_type: options.idType, language: options.language });

    return this.request.get(
      `${this.apiRoot}/customers/${encodeURIComponent(customerId)}/subscription_preferences${query}`,
    );
  }

  /**
   * Look up the senders and channels a person has opted out of, across all
   * opt-out channels. An entry's presence means the person is opted out.
   *
   * @param customerId The person's `id` or `cio_id`.
   * @returns The parsed JSON response body (`{ optouts: [{ from, channel }] }`).
   * @throws {MissingParamError} If `customerId` is empty.
   */
  getCustomerOptouts(customerId: string | number) {
    if (isEmpty(customerId)) {
      throw new MissingParamError('customerId');
    }

    return this.request.get(`${this.apiRoot}/customers/${encodeURIComponent(customerId)}/optouts`);
  }

  /**
   * Opt a person out of, or back in to, specific senders and channels. The API
   * processes the change asynchronously, so a read right after may not show it yet.
   *
   * @param customerId The person's `id` or `cio_id`.
   * @param optouts One entry per sender/channel (non-empty). See {@link CustomerOptoutUpdate}.
   * @returns The parsed JSON response body (empty on success).
   * @throws {MissingParamError} If `customerId` is empty or `optouts` is not a non-empty array.
   */
  updateCustomerOptouts(customerId: string | number, optouts: CustomerOptoutUpdate[]) {
    if (isEmpty(customerId)) {
      throw new MissingParamError('customerId');
    }

    if (!Array.isArray(optouts) || optouts.length === 0) {
      throw new MissingParamError('optouts');
    }

    return this.request.put(`${this.apiRoot}/customers/${encodeURIComponent(customerId)}/optouts`, { optouts });
  }

  /**
   * List the people in your workspace who have opted out of a sender, across
   * all opt-out channels (SMS and WhatsApp). Each entry is one person with the
   * senders and channels they've opted out of. Pass a page's `next` value as
   * `start` to get the following page; `next` is absent on the last page.
   *
   * @param options Optional sender filter and pagination (`limit` defaults to 100, max 1000). See {@link ListOptoutsOptions}.
   * @returns The parsed JSON response body (`{ optouts: [{ customer_id, cio_id, optouts: [{ channel, from }] }], next }`).
   */
  listOptouts(options: ListOptoutsOptions = {}) {
    const query = buildQueryString({
      from: options.from,
      start: options.start,
      limit: options.limit,
    });

    return this.request.get(`${this.apiRoot}/optouts${query}`);
  }

  /**
   * Search for people matching a filter.
   *
   * @param filter A segment/attribute filter expression (and/or/not). See {@link Filter}.
   * @param options Optional pagination. See {@link PaginationOptions}.
   * @returns The parsed JSON response body (`{ identifiers: [...], ids: [...], next }`).
   * @throws {MissingParamError} If `filter` is `null` or `undefined`.
   */
  searchCustomers(filter: Filter, options: PaginationOptions = {}) {
    if (filter == null) {
      throw new MissingParamError('filter');
    }

    const query = buildQueryString({ start: options.start, limit: options.limit });

    return this.request.post(`${this.apiRoot}/customers${query}`, { filter });
  }

  /**
   * Look up attributes and devices for a set of people in one request.
   *
   * @param ids The identifiers of the people to look up (non-empty).
   * @param idType Which identifier kind every value in `ids` is. Omit to use the API's default.
   * @returns The parsed JSON response body (`{ customers: [...] }`).
   * @throws {MissingParamError} If `ids` is not a non-empty array.
   * @throws {Error} If `idType` is provided and is not a valid {@link IdentifierType}.
   */
  getCustomersAttributes(ids: Array<string | number>, idType?: IdentifierType) {
    if (!Array.isArray(ids) || ids.length === 0) {
      throw new MissingParamError('ids');
    }

    if (idType !== undefined && !isIdentifierType(idType)) {
      throw new Error('idType must be one of "id", "cio_id", "email", or "phone"');
    }

    const query = buildQueryString({ id_type: idType });

    return this.request.post(`${this.apiRoot}/customers/attributes${query}`, { ids });
  }

  /**
   * Get an object's attributes.
   *
   * @param objectTypeId The object type's numeric id.
   * @param objectId The object's identifier value.
   * @param idType Which identifier kind `objectId` is (`object_id` or `cio_object_id`).
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `objectTypeId` or `objectId` is empty.
   */
  getObjectAttributes(objectTypeId: string | number, objectId: string | number, idType?: ObjectIdType) {
    if (isEmpty(objectTypeId)) {
      throw new MissingParamError('objectTypeId');
    }

    if (isEmpty(objectId)) {
      throw new MissingParamError('objectId');
    }

    if (idType !== undefined && !isObjectIdType(idType)) {
      throw new Error('idType must be one of "object_id" or "cio_object_id"');
    }

    const query = buildQueryString({ id_type: idType });

    return this.request.get(
      `${this.apiRoot}/objects/${encodeURIComponent(objectTypeId)}/${encodeURIComponent(objectId)}/attributes${query}`,
    );
  }

  /**
   * Get an object's relationships to people.
   *
   * @param objectTypeId The object type's numeric id.
   * @param objectId The object's identifier value.
   * @param options Optional identifier kind and pagination. See {@link ObjectRelationshipsOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `objectTypeId` or `objectId` is empty.
   */
  getObjectRelationships(
    objectTypeId: string | number,
    objectId: string | number,
    options: ObjectRelationshipsOptions = {},
  ) {
    if (isEmpty(objectTypeId)) {
      throw new MissingParamError('objectTypeId');
    }

    if (isEmpty(objectId)) {
      throw new MissingParamError('objectId');
    }

    if (options.idType !== undefined && !isObjectIdType(options.idType)) {
      throw new Error('idType must be one of "object_id" or "cio_object_id"');
    }

    const query = buildQueryString({ id_type: options.idType, start: options.start, limit: options.limit });

    return this.request.get(
      `${this.apiRoot}/objects/${encodeURIComponent(objectTypeId)}/${encodeURIComponent(objectId)}/relationships${query}`,
    );
  }

  /**
   * Find objects of a given type matching a filter.
   *
   * @param objectTypeId The object type's numeric id.
   * @param filter An {@link ObjectFilter} expression — `object_attribute` leaf
   *   conditions composed with `and` / `or` / `not`.
   * @param options Optional pagination. See {@link PaginationOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `objectTypeId` is empty or `filter` is `null`/`undefined`.
   */
  findObjects(objectTypeId: string | number, filter: ObjectFilter, options: PaginationOptions = {}) {
    if (isEmpty(objectTypeId)) {
      throw new MissingParamError('objectTypeId');
    }

    if (filter == null) {
      throw new MissingParamError('filter');
    }

    const query = buildQueryString({ start: options.start, limit: options.limit });

    return this.request.post(`${this.apiRoot}/objects${query}`, { object_type_id: objectTypeId, filter });
  }

  /**
   * List the object types defined in your workspace.
   *
   * @returns The parsed JSON response body (`{ types: [...] }`).
   */
  listObjectTypes() {
    return this.request.get(`${this.apiRoot}/object_types`);
  }

  /**
   * List activities across your workspace.
   *
   * @param options Optional filters/pagination. See {@link ListActivitiesOptions}.
   * @returns The parsed JSON response body (`{ activities: [...], next }`).
   * @throws {Error} If `options.idType` is provided and is not a valid {@link IdentifierType}.
   */
  listActivities(options: ListActivitiesOptions = {}) {
    if (options.idType !== undefined && !isIdentifierType(options.idType)) {
      throw new Error('idType must be one of "id", "cio_id", "email", or "phone"');
    }

    const query = buildQueryString({
      start: options.start,
      limit: options.limit,
      type: options.type,
      name: options.name,
      deleted: options.deleted,
      customer_id: options.customerId,
      id_type: options.idType,
    });

    return this.request.get(`${this.apiRoot}/activities${query}`);
  }

  /**
   * List the segments in your workspace.
   *
   * @returns The parsed JSON response body (`{ segments: [...] }`).
   */
  listSegments() {
    return this.request.get(`${this.apiRoot}/segments`);
  }

  /**
   * Create a manual segment.
   *
   * @param segment The segment definition. `name` is required. See {@link SegmentInput}.
   * @returns The parsed JSON response body (`{ segment: {...} }`).
   * @throws {MissingParamError} If `segment` is missing/not an object, or `segment.name` is empty.
   */
  createSegment(segment: SegmentInput) {
    if (segment == null || typeof segment !== 'object') {
      throw new MissingParamError('segment');
    }

    if (isEmpty(segment.name)) {
      throw new MissingParamError('segment.name');
    }

    return this.request.post(`${this.apiRoot}/segments`, { segment });
  }

  /**
   * Get a single segment's metadata.
   *
   * @param segmentId The segment's numeric id.
   * @returns The parsed JSON response body (`{ segment: {...} }`).
   * @throws {MissingParamError} If `segmentId` is empty.
   */
  getSegment(segmentId: string | number) {
    if (isEmpty(segmentId)) {
      throw new MissingParamError('segmentId');
    }

    return this.request.get(`${this.apiRoot}/segments/${encodeURIComponent(segmentId)}`);
  }

  /**
   * Delete a manual segment.
   *
   * @param segmentId The segment's numeric id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `segmentId` is empty.
   */
  deleteSegment(segmentId: string | number) {
    if (isEmpty(segmentId)) {
      throw new MissingParamError('segmentId');
    }

    return this.request.destroy(`${this.apiRoot}/segments/${encodeURIComponent(segmentId)}`);
  }

  /**
   * Get the number of people in a segment.
   *
   * @param segmentId The segment's numeric id.
   * @returns The parsed JSON response body (`{ count, ... }`).
   * @throws {MissingParamError} If `segmentId` is empty.
   */
  getSegmentCustomerCount(segmentId: string | number) {
    if (isEmpty(segmentId)) {
      throw new MissingParamError('segmentId');
    }

    return this.request.get(`${this.apiRoot}/segments/${encodeURIComponent(segmentId)}/customer_count`);
  }

  /**
   * List the people who belong to a segment.
   *
   * @param segmentId The segment's numeric id.
   * @param options Optional pagination. See {@link PaginationOptions}.
   * @returns The parsed JSON response body (`{ ids: [...], identifiers: [...], next }`).
   * @throws {MissingParamError} If `segmentId` is empty.
   */
  getSegmentMembership(segmentId: string | number, options: PaginationOptions = {}) {
    if (isEmpty(segmentId)) {
      throw new MissingParamError('segmentId');
    }

    const query = buildQueryString({ start: options.start, limit: options.limit });

    return this.request.get(`${this.apiRoot}/segments/${encodeURIComponent(segmentId)}/membership${query}`);
  }

  /**
   * Get the campaigns, newsletters, and other resources that use a segment.
   *
   * @param segmentId The segment's numeric id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `segmentId` is empty.
   */
  getSegmentUsedBy(segmentId: string | number) {
    if (isEmpty(segmentId)) {
      throw new MissingParamError('segmentId');
    }

    return this.request.get(`${this.apiRoot}/segments/${encodeURIComponent(segmentId)}/used_by`);
  }

  /**
   * List the subscription topics defined in your workspace.
   *
   * @returns The parsed JSON response body (`{ topics: [...] }`).
   */
  listSubscriptionTopics() {
    return this.request.get(`${this.apiRoot}/subscription_topics`);
  }

  /**
   * List the subscription channels configured in your workspace.
   *
   * @returns The parsed JSON response body.
   */
  listSubscriptionChannels() {
    return this.request.get(`${this.apiRoot}/subscription_channels`);
  }

  /**
   * Generate a subscription center token for a person. The token authenticates
   * a hosted subscription-center link so the person can manage their preferences.
   *
   * @param customerId The person's identifier value.
   * @returns The parsed JSON response body (`{ token }`).
   * @throws {MissingParamError} If `customerId` is empty.
   */
  getSubscriptionCenterToken(customerId: string | number) {
    if (isEmpty(customerId)) {
      throw new MissingParamError('customerId');
    }

    return this.request.get(`${this.apiRoot}/subscription_center/${encodeURIComponent(customerId)}/token`);
  }

  /**
   * List the transactional messages in your workspace.
   *
   * @returns The parsed JSON response body.
   */
  listTransactionalMessages() {
    return this.request.get(`${this.apiRoot}/transactional`);
  }

  /**
   * Get a single transactional message's metadata.
   *
   * @param transactionalId The transactional message's numeric id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `transactionalId` is empty.
   */
  getTransactionalMessage(transactionalId: string | number) {
    if (isEmpty(transactionalId)) {
      throw new MissingParamError('transactionalId');
    }

    return this.request.get(`${this.apiRoot}/transactional/${encodeURIComponent(transactionalId)}`);
  }

  /**
   * List all content variants of a transactional message.
   *
   * @param transactionalId The transactional message's numeric id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `transactionalId` is empty.
   */
  getTransactionalMessageContents(transactionalId: string | number) {
    if (isEmpty(transactionalId)) {
      throw new MissingParamError('transactionalId');
    }

    return this.request.get(`${this.apiRoot}/transactional/${encodeURIComponent(transactionalId)}/contents`);
  }

  /**
   * Get a single content variant (translation) of a transactional message by its id.
   * To look a translation up by language instead, use
   * {@link APIClient.getTransactionalMessageLanguage}.
   *
   * @param transactionalId The transactional message's numeric id.
   * @param contentId The content variant's numeric id.
   * @returns The parsed JSON response body (`{ content: {...} }`).
   * @throws {MissingParamError} If `transactionalId` or `contentId` is empty.
   */
  getTransactionalMessageContent(transactionalId: string | number, contentId: string | number) {
    if (isEmpty(transactionalId)) {
      throw new MissingParamError('transactionalId');
    }

    if (isEmpty(contentId)) {
      throw new MissingParamError('contentId');
    }

    return this.request.get(
      `${this.apiRoot}/transactional/${encodeURIComponent(transactionalId)}/contents/${encodeURIComponent(contentId)}`,
    );
  }

  /**
   * Get a single-language translation of a transactional message.
   *
   * @param transactionalId The transactional message's numeric id.
   * @param language The IETF language tag of the translation.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `transactionalId` or `language` is empty.
   */
  getTransactionalMessageLanguage(transactionalId: string | number, language: string) {
    if (isEmpty(transactionalId)) {
      throw new MissingParamError('transactionalId');
    }

    if (isEmpty(language)) {
      throw new MissingParamError('language');
    }

    return this.request.get(
      `${this.apiRoot}/transactional/${encodeURIComponent(transactionalId)}/language/${encodeURIComponent(language)}`,
    );
  }

  /**
   * Update a single-language translation of a transactional message.
   *
   * @param transactionalId The transactional message's numeric id.
   * @param language The IETF language tag of the translation.
   * @param data The translation fields to update.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `transactionalId` or `language` is empty.
   */
  updateTransactionalMessageLanguage(transactionalId: string | number, language: string, data: RequestData = {}) {
    if (isEmpty(transactionalId)) {
      throw new MissingParamError('transactionalId');
    }

    if (isEmpty(language)) {
      throw new MissingParamError('language');
    }

    return this.request.put(
      `${this.apiRoot}/transactional/${encodeURIComponent(transactionalId)}/language/${encodeURIComponent(language)}`,
      data,
    );
  }

  /**
   * Get the individual deliveries (sends) of a transactional message.
   *
   * @param transactionalId The transactional message's numeric id.
   * @param options Optional filters/pagination. See {@link TransactionalDeliveriesOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `transactionalId` is empty.
   */
  getTransactionalMessageDeliveries(transactionalId: string | number, options: TransactionalDeliveriesOptions = {}) {
    if (isEmpty(transactionalId)) {
      throw new MissingParamError('transactionalId');
    }

    const query = buildQueryString({
      start: options.start,
      limit: options.limit,
      metric: options.metric,
      start_ts: options.start_ts,
      end_ts: options.end_ts,
      get_tracked_responses: options.get_tracked_responses,
    });

    return this.request.get(`${this.apiRoot}/transactional/${encodeURIComponent(transactionalId)}/messages${query}`);
  }

  /**
   * Get delivery metrics for a transactional message over time.
   *
   * @param transactionalId The transactional message's numeric id.
   * @param options Optional reporting window. See {@link TransactionalMetricsOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `transactionalId` is empty.
   */
  getTransactionalMessageMetrics(transactionalId: string | number, options: TransactionalMetricsOptions = {}) {
    if (isEmpty(transactionalId)) {
      throw new MissingParamError('transactionalId');
    }

    const query = buildQueryString({ period: options.period, steps: options.steps });

    return this.request.get(`${this.apiRoot}/transactional/${encodeURIComponent(transactionalId)}/metrics${query}`);
  }

  /**
   * Get link (click) metrics for a transactional message over time.
   *
   * @param transactionalId The transactional message's numeric id.
   * @param options Optional reporting window. See {@link TransactionalLinkMetricsOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `transactionalId` is empty.
   */
  getTransactionalMessageLinkMetrics(transactionalId: string | number, options: TransactionalLinkMetricsOptions = {}) {
    if (isEmpty(transactionalId)) {
      throw new MissingParamError('transactionalId');
    }

    const query = buildQueryString({ period: options.period, steps: options.steps, unique: options.unique });

    return this.request.get(
      `${this.apiRoot}/transactional/${encodeURIComponent(transactionalId)}/metrics/links${query}`,
    );
  }

  /**
   * Update a transactional message's content variant.
   *
   * @param transactionalId The transactional message's numeric id.
   * @param contentId The content variant's numeric id.
   * @param data The content fields to update.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `transactionalId` or `contentId` is empty.
   */
  updateTransactionalMessageContent(
    transactionalId: string | number,
    contentId: string | number,
    data: RequestData = {},
  ) {
    if (isEmpty(transactionalId)) {
      throw new MissingParamError('transactionalId');
    }

    if (isEmpty(contentId)) {
      throw new MissingParamError('contentId');
    }

    return this.request.put(
      `${this.apiRoot}/transactional/${encodeURIComponent(transactionalId)}/content/${encodeURIComponent(contentId)}`,
      data,
    );
  }

  /**
   * Build the base URL for a campaign/broadcast resource. Shared by the
   * campaign and broadcast methods, which have identical sub-resource paths.
   */
  private resourceBase(resource: 'campaigns' | 'broadcasts' | 'newsletters', id: string | number) {
    return `${this.apiRoot}/${resource}/${encodeURIComponent(id)}`;
  }

  /**
   * List the campaigns in your workspace.
   *
   * @returns The parsed JSON response body (`{ campaigns: [...] }`).
   */
  listCampaigns() {
    return this.request.get(`${this.apiRoot}/campaigns`);
  }

  /**
   * Get a single campaign's metadata.
   *
   * @param campaignId The campaign's numeric id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `campaignId` is empty.
   */
  getCampaign(campaignId: string | number) {
    if (isEmpty(campaignId)) {
      throw new MissingParamError('campaignId');
    }

    return this.request.get(this.resourceBase('campaigns', campaignId));
  }

  /**
   * List a campaign's actions.
   *
   * @param campaignId The campaign's numeric id.
   * @param options Optional pagination cursor (`start`).
   * @returns The parsed JSON response body (`{ actions: [...], next }`).
   * @throws {MissingParamError} If `campaignId` is empty.
   */
  getCampaignActions(campaignId: string | number, options: { start?: string } = {}) {
    if (isEmpty(campaignId)) {
      throw new MissingParamError('campaignId');
    }

    const query = buildQueryString({ start: options.start });

    return this.request.get(`${this.resourceBase('campaigns', campaignId)}/actions${query}`);
  }

  /**
   * Get a single action of a campaign.
   *
   * @param campaignId The campaign's numeric id.
   * @param actionId The action's numeric id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `campaignId` or `actionId` is empty.
   */
  getCampaignAction(campaignId: string | number, actionId: string | number) {
    if (isEmpty(campaignId)) {
      throw new MissingParamError('campaignId');
    }

    if (isEmpty(actionId)) {
      throw new MissingParamError('actionId');
    }

    return this.request.get(`${this.resourceBase('campaigns', campaignId)}/actions/${encodeURIComponent(actionId)}`);
  }

  /**
   * Update an action of a campaign (e.g. its message content).
   *
   * @param campaignId The campaign's numeric id.
   * @param actionId The action's numeric id.
   * @param data The action fields to update.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `campaignId` or `actionId` is empty.
   */
  updateCampaignAction(campaignId: string | number, actionId: string | number, data: RequestData = {}) {
    if (isEmpty(campaignId)) {
      throw new MissingParamError('campaignId');
    }

    if (isEmpty(actionId)) {
      throw new MissingParamError('actionId');
    }

    return this.request.put(
      `${this.resourceBase('campaigns', campaignId)}/actions/${encodeURIComponent(actionId)}`,
      data,
    );
  }

  /**
   * Get a single-language translation of a campaign action.
   *
   * @param campaignId The campaign's numeric id.
   * @param actionId The action's numeric id.
   * @param language The IETF language tag.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `campaignId`, `actionId`, or `language` is empty.
   */
  getCampaignActionLanguage(campaignId: string | number, actionId: string | number, language: string) {
    if (isEmpty(campaignId)) {
      throw new MissingParamError('campaignId');
    }

    if (isEmpty(actionId)) {
      throw new MissingParamError('actionId');
    }

    if (isEmpty(language)) {
      throw new MissingParamError('language');
    }

    return this.request.get(
      `${this.resourceBase('campaigns', campaignId)}/actions/${encodeURIComponent(actionId)}/language/${encodeURIComponent(language)}`,
    );
  }

  /**
   * Update a single-language translation of a campaign action.
   *
   * @param campaignId The campaign's numeric id.
   * @param actionId The action's numeric id.
   * @param language The IETF language tag.
   * @param data The translation fields to update.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `campaignId`, `actionId`, or `language` is empty.
   */
  updateCampaignActionLanguage(
    campaignId: string | number,
    actionId: string | number,
    language: string,
    data: RequestData = {},
  ) {
    if (isEmpty(campaignId)) {
      throw new MissingParamError('campaignId');
    }

    if (isEmpty(actionId)) {
      throw new MissingParamError('actionId');
    }

    if (isEmpty(language)) {
      throw new MissingParamError('language');
    }

    return this.request.put(
      `${this.resourceBase('campaigns', campaignId)}/actions/${encodeURIComponent(actionId)}/language/${encodeURIComponent(language)}`,
      data,
    );
  }

  /**
   * Get metrics for a single campaign action over time. Aggregated across all
   * channels (the API does not accept a `type` filter here).
   *
   * @param campaignId The campaign's numeric id.
   * @param actionId The action's numeric id.
   * @param options Optional reporting window/version. See {@link CampaignActionMetricsOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `campaignId` or `actionId` is empty.
   */
  getCampaignActionMetrics(
    campaignId: string | number,
    actionId: string | number,
    options: CampaignActionMetricsOptions = {},
  ) {
    if (isEmpty(campaignId)) {
      throw new MissingParamError('campaignId');
    }

    if (isEmpty(actionId)) {
      throw new MissingParamError('actionId');
    }

    const query = buildQueryString({
      version: options.version,
      res: options.res,
      tz: options.tz,
      start: options.start,
      end: options.end,
      period: options.period,
      steps: options.steps,
    });

    return this.request.get(
      `${this.resourceBase('campaigns', campaignId)}/actions/${encodeURIComponent(actionId)}/metrics${query}`,
    );
  }

  /**
   * Get link (click) metrics for a single campaign action over time.
   *
   * @param campaignId The campaign's numeric id.
   * @param actionId The action's numeric id.
   * @param options Optional reporting window. See {@link LinkMetricsOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `campaignId` or `actionId` is empty.
   */
  getCampaignActionMetricsLinks(
    campaignId: string | number,
    actionId: string | number,
    options: LinkMetricsOptions = {},
  ) {
    if (isEmpty(campaignId)) {
      throw new MissingParamError('campaignId');
    }

    if (isEmpty(actionId)) {
      throw new MissingParamError('actionId');
    }

    const query = buildQueryString({ period: options.period, steps: options.steps, unique: options.unique });

    return this.request.get(
      `${this.resourceBase('campaigns', campaignId)}/actions/${encodeURIComponent(actionId)}/metrics/links${query}`,
    );
  }

  /**
   * Get delivery metrics for a campaign over time.
   *
   * @param campaignId The campaign's numeric id.
   * @param options Optional reporting window/filters. See {@link CampaignMetricsOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `campaignId` is empty.
   */
  getCampaignMetrics(campaignId: string | number, options: CampaignMetricsOptions = {}) {
    if (isEmpty(campaignId)) {
      throw new MissingParamError('campaignId');
    }

    const query = buildQueryString({
      version: options.version,
      type: options.type,
      res: options.res,
      tz: options.tz,
      start: options.start,
      end: options.end,
      period: options.period,
      steps: options.steps,
    });

    return this.request.get(`${this.resourceBase('campaigns', campaignId)}/metrics${query}`);
  }

  /**
   * Get link (click) metrics for a campaign over time.
   *
   * @param campaignId The campaign's numeric id.
   * @param options Optional reporting window. See {@link LinkMetricsOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `campaignId` is empty.
   */
  getCampaignMetricsLinks(campaignId: string | number, options: LinkMetricsOptions = {}) {
    if (isEmpty(campaignId)) {
      throw new MissingParamError('campaignId');
    }

    const query = buildQueryString({ period: options.period, steps: options.steps, unique: options.unique });

    return this.request.get(`${this.resourceBase('campaigns', campaignId)}/metrics/links${query}`);
  }

  /**
   * Get a campaign's journey metrics (per-step conversion funnel) over a window.
   *
   * @param campaignId The campaign's numeric id.
   * @param options Required window and resolution. See {@link JourneyMetricsOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `campaignId`, `options.start`, `options.end`, or `options.res` is empty.
   */
  getCampaignJourneyMetrics(campaignId: string | number, options: JourneyMetricsOptions) {
    if (isEmpty(campaignId)) {
      throw new MissingParamError('campaignId');
    }

    if (options == null || isEmpty(options.start)) {
      throw new MissingParamError('options.start');
    }

    if (isEmpty(options.end)) {
      throw new MissingParamError('options.end');
    }

    if (isEmpty(options.res)) {
      throw new MissingParamError('options.res');
    }

    const query = buildQueryString({ start: options.start, end: options.end, resolution: options.res });

    return this.request.get(`${this.resourceBase('campaigns', campaignId)}/journey_metrics${query}`);
  }

  /**
   * Get the individual messages (deliveries) sent by a campaign.
   *
   * @param campaignId The campaign's numeric id.
   * @param options Optional filters/pagination. See {@link CampaignMessagesOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `campaignId` is empty.
   */
  getCampaignMessages(campaignId: string | number, options: CampaignMessagesOptions = {}) {
    if (isEmpty(campaignId)) {
      throw new MissingParamError('campaignId');
    }

    const query = buildQueryString({
      start: options.start,
      limit: options.limit,
      type: options.type,
      metric: options.metric,
      drafts: options.drafts,
      start_ts: options.start_ts,
      end_ts: options.end_ts,
      get_tracked_responses: options.get_tracked_responses,
    });

    return this.request.get(`${this.resourceBase('campaigns', campaignId)}/messages${query}`);
  }

  /**
   * Get the status of an API-triggered broadcast run. Pairs with {@link APIClient.triggerBroadcast}.
   *
   * @param broadcastId The broadcast (campaign) id.
   * @param triggerId The trigger id returned by `triggerBroadcast`.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `broadcastId` or `triggerId` is empty.
   */
  getBroadcastTriggerStatus(broadcastId: string | number, triggerId: string | number) {
    if (isEmpty(broadcastId)) {
      throw new MissingParamError('broadcastId');
    }

    if (isEmpty(triggerId)) {
      throw new MissingParamError('triggerId');
    }

    return this.request.get(
      `${this.apiRoot}/campaigns/${encodeURIComponent(broadcastId)}/triggers/${encodeURIComponent(triggerId)}`,
    );
  }

  /**
   * Get the per-recipient errors for an API-triggered broadcast run.
   *
   * @param broadcastId The broadcast (campaign) id.
   * @param triggerId The trigger id returned by `triggerBroadcast`.
   * @param options Optional pagination. See {@link PaginationOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `broadcastId` or `triggerId` is empty.
   */
  getBroadcastTriggerErrors(broadcastId: string | number, triggerId: string | number, options: PaginationOptions = {}) {
    if (isEmpty(broadcastId)) {
      throw new MissingParamError('broadcastId');
    }

    if (isEmpty(triggerId)) {
      throw new MissingParamError('triggerId');
    }

    const query = buildQueryString({ start: options.start, limit: options.limit });

    return this.request.get(
      `${this.apiRoot}/campaigns/${encodeURIComponent(broadcastId)}/triggers/${encodeURIComponent(triggerId)}/errors${query}`,
    );
  }

  /**
   * Cancel a broadcast trigger scheduled with `scheduled_at` before it fires.
   * The API takes no request body.
   *
   * A trigger with a `rate_limit` can also be cancelled while it sends: no more
   * people enter the broadcast, and people who already entered continue through
   * the workflow. Cancelling a trigger that is already cancelled succeeds and
   * returns it unchanged. The broadcast itself is not cancelled, so you can
   * trigger it again.
   *
   * The API responds `409` when the trigger can't be cancelled: it is resolving
   * its audience, sending without a `rate_limit`, or has already sent. It
   * responds `404` when the broadcast or trigger doesn't exist.
   *
   * @param broadcastId The broadcast (campaign) id.
   * @param triggerId The trigger id returned by `triggerBroadcast`.
   * @returns The parsed JSON response body (`{ trigger: {...} }`, with `cancelled_at` set).
   * @throws {MissingParamError} If `broadcastId` or `triggerId` is empty.
   */
  cancelBroadcastTrigger(broadcastId: string | number, triggerId: string | number) {
    if (isEmpty(broadcastId)) {
      throw new MissingParamError('broadcastId');
    }

    if (isEmpty(triggerId)) {
      throw new MissingParamError('triggerId');
    }

    return this.request.post(
      `${this.apiRoot}/campaigns/${encodeURIComponent(broadcastId)}/triggers/${encodeURIComponent(triggerId)}/cancel`,
    );
  }

  /**
   * List the broadcasts in your workspace.
   *
   * @returns The parsed JSON response body (`{ broadcasts: [...] }`).
   */
  listBroadcasts() {
    return this.request.get(`${this.apiRoot}/broadcasts`);
  }

  /**
   * Get a single broadcast's metadata.
   *
   * @param broadcastId The broadcast's numeric id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `broadcastId` is empty.
   */
  getBroadcast(broadcastId: string | number) {
    if (isEmpty(broadcastId)) {
      throw new MissingParamError('broadcastId');
    }

    return this.request.get(this.resourceBase('broadcasts', broadcastId));
  }

  /**
   * List a broadcast's actions.
   *
   * @param broadcastId The broadcast's numeric id.
   * @returns The parsed JSON response body (`{ actions: [...] }`).
   * @throws {MissingParamError} If `broadcastId` is empty.
   */
  getBroadcastActions(broadcastId: string | number) {
    if (isEmpty(broadcastId)) {
      throw new MissingParamError('broadcastId');
    }

    return this.request.get(`${this.resourceBase('broadcasts', broadcastId)}/actions`);
  }

  /**
   * Get a single action of a broadcast.
   *
   * @param broadcastId The broadcast's numeric id.
   * @param actionId The action's numeric id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `broadcastId` or `actionId` is empty.
   */
  getBroadcastAction(broadcastId: string | number, actionId: string | number) {
    if (isEmpty(broadcastId)) {
      throw new MissingParamError('broadcastId');
    }

    if (isEmpty(actionId)) {
      throw new MissingParamError('actionId');
    }

    return this.request.get(`${this.resourceBase('broadcasts', broadcastId)}/actions/${encodeURIComponent(actionId)}`);
  }

  /**
   * Update an action of a broadcast (e.g. its message content).
   *
   * @param broadcastId The broadcast's numeric id.
   * @param actionId The action's numeric id.
   * @param data The action fields to update.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `broadcastId` or `actionId` is empty.
   */
  updateBroadcastAction(broadcastId: string | number, actionId: string | number, data: RequestData = {}) {
    if (isEmpty(broadcastId)) {
      throw new MissingParamError('broadcastId');
    }

    if (isEmpty(actionId)) {
      throw new MissingParamError('actionId');
    }

    return this.request.put(
      `${this.resourceBase('broadcasts', broadcastId)}/actions/${encodeURIComponent(actionId)}`,
      data,
    );
  }

  /**
   * Get a single-language translation of a broadcast action.
   *
   * @param broadcastId The broadcast's numeric id.
   * @param actionId The action's numeric id.
   * @param language The IETF language tag.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `broadcastId`, `actionId`, or `language` is empty.
   */
  getBroadcastActionLanguage(broadcastId: string | number, actionId: string | number, language: string) {
    if (isEmpty(broadcastId)) {
      throw new MissingParamError('broadcastId');
    }

    if (isEmpty(actionId)) {
      throw new MissingParamError('actionId');
    }

    if (isEmpty(language)) {
      throw new MissingParamError('language');
    }

    return this.request.get(
      `${this.resourceBase('broadcasts', broadcastId)}/actions/${encodeURIComponent(actionId)}/language/${encodeURIComponent(language)}`,
    );
  }

  /**
   * Update a single-language translation of a broadcast action.
   *
   * @param broadcastId The broadcast's numeric id.
   * @param actionId The action's numeric id.
   * @param language The IETF language tag.
   * @param data The translation fields to update.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `broadcastId`, `actionId`, or `language` is empty.
   */
  updateBroadcastActionLanguage(
    broadcastId: string | number,
    actionId: string | number,
    language: string,
    data: RequestData = {},
  ) {
    if (isEmpty(broadcastId)) {
      throw new MissingParamError('broadcastId');
    }

    if (isEmpty(actionId)) {
      throw new MissingParamError('actionId');
    }

    if (isEmpty(language)) {
      throw new MissingParamError('language');
    }

    return this.request.put(
      `${this.resourceBase('broadcasts', broadcastId)}/actions/${encodeURIComponent(actionId)}/language/${encodeURIComponent(language)}`,
      data,
    );
  }

  /**
   * Get metrics for a single broadcast action over time. Aggregated across all
   * channels (the API does not accept a `type` filter here).
   *
   * @param broadcastId The broadcast's numeric id.
   * @param actionId The action's numeric id.
   * @param options Optional reporting window. See {@link MetricsWindowOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `broadcastId` or `actionId` is empty.
   */
  getBroadcastActionMetrics(
    broadcastId: string | number,
    actionId: string | number,
    options: MetricsWindowOptions = {},
  ) {
    if (isEmpty(broadcastId)) {
      throw new MissingParamError('broadcastId');
    }

    if (isEmpty(actionId)) {
      throw new MissingParamError('actionId');
    }

    const query = buildQueryString({ period: options.period, steps: options.steps });

    return this.request.get(
      `${this.resourceBase('broadcasts', broadcastId)}/actions/${encodeURIComponent(actionId)}/metrics${query}`,
    );
  }

  /**
   * Get link (click) metrics for a single broadcast action over time.
   *
   * @param broadcastId The broadcast's numeric id.
   * @param actionId The action's numeric id.
   * @param options Optional reporting window. See {@link LinkMetricsOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `broadcastId` or `actionId` is empty.
   */
  getBroadcastActionMetricsLinks(
    broadcastId: string | number,
    actionId: string | number,
    options: LinkMetricsOptions = {},
  ) {
    if (isEmpty(broadcastId)) {
      throw new MissingParamError('broadcastId');
    }

    if (isEmpty(actionId)) {
      throw new MissingParamError('actionId');
    }

    const query = buildQueryString({ period: options.period, steps: options.steps, unique: options.unique });

    return this.request.get(
      `${this.resourceBase('broadcasts', broadcastId)}/actions/${encodeURIComponent(actionId)}/metrics/links${query}`,
    );
  }

  /**
   * Get delivery metrics for a broadcast over time.
   *
   * @param broadcastId The broadcast's numeric id.
   * @param options Optional reporting window/filters. See {@link MetricsOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `broadcastId` is empty.
   */
  getBroadcastMetrics(broadcastId: string | number, options: MetricsOptions = {}) {
    if (isEmpty(broadcastId)) {
      throw new MissingParamError('broadcastId');
    }

    const query = buildQueryString({ period: options.period, steps: options.steps, type: options.type });

    return this.request.get(`${this.resourceBase('broadcasts', broadcastId)}/metrics${query}`);
  }

  /**
   * Get link (click) metrics for a broadcast over time.
   *
   * @param broadcastId The broadcast's numeric id.
   * @param options Optional reporting window. See {@link LinkMetricsOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `broadcastId` is empty.
   */
  getBroadcastMetricsLinks(broadcastId: string | number, options: LinkMetricsOptions = {}) {
    if (isEmpty(broadcastId)) {
      throw new MissingParamError('broadcastId');
    }

    const query = buildQueryString({ period: options.period, steps: options.steps, unique: options.unique });

    return this.request.get(`${this.resourceBase('broadcasts', broadcastId)}/metrics/links${query}`);
  }

  /**
   * Get the individual messages (deliveries) sent by a broadcast.
   *
   * @param broadcastId The broadcast's numeric id.
   * @param options Optional filters/pagination. See {@link BroadcastMessagesOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `broadcastId` is empty.
   */
  getBroadcastMessages(broadcastId: string | number, options: BroadcastMessagesOptions = {}) {
    if (isEmpty(broadcastId)) {
      throw new MissingParamError('broadcastId');
    }

    const query = buildQueryString({
      start: options.start,
      limit: options.limit,
      metric: options.metric,
      type: options.type,
      start_ts: options.start_ts,
      end_ts: options.end_ts,
      get_tracked_responses: options.get_tracked_responses,
    });

    return this.request.get(`${this.resourceBase('broadcasts', broadcastId)}/messages${query}`);
  }

  /**
   * List the API triggers fired for a broadcast.
   *
   * @param broadcastId The broadcast's numeric id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `broadcastId` is empty.
   */
  getBroadcastTriggers(broadcastId: string | number) {
    if (isEmpty(broadcastId)) {
      throw new MissingParamError('broadcastId');
    }

    return this.request.get(`${this.resourceBase('broadcasts', broadcastId)}/triggers`);
  }

  /**
   * List the newsletters in your workspace.
   *
   * @param options Optional pagination and sort. See {@link ListNewslettersOptions}.
   * @returns The parsed JSON response body (`{ newsletters: [...], next }`).
   */
  listNewsletters(options: ListNewslettersOptions = {}) {
    const query = buildQueryString({ start: options.start, limit: options.limit, sort: options.sort });

    return this.request.get(`${this.apiRoot}/newsletters${query}`);
  }

  /**
   * Create a newsletter.
   *
   * To create a repeatable send, a newsletter you trigger through the API, set `trigger_mode` to
   * `api` (the default is `none`, a one-time send). The API does not activate it when you create
   * it: call {@link APIClient.activateNewsletter}, then {@link APIClient.triggerNewsletter}. The
   * API refuses a `trigger_mode` other than `none` or `api` with a `400`. Newsletter responses
   * include `trigger_mode` and `trigger_activated_at` (Unix seconds, `null` until you activate a
   * repeatable send).
   *
   * @param data The newsletter definition.
   * @returns The parsed JSON response body.
   */
  createNewsletter(data: RequestData = {}) {
    return this.request.post(`${this.apiRoot}/newsletters`, data);
  }

  /**
   * Get a single newsletter's metadata.
   *
   * @param newsletterId The newsletter's numeric id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` is empty.
   */
  getNewsletter(newsletterId: string | number) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    return this.request.get(this.resourceBase('newsletters', newsletterId));
  }

  /**
   * Delete a newsletter.
   *
   * @param newsletterId The newsletter's numeric id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` is empty.
   */
  deleteNewsletter(newsletterId: string | number) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    return this.request.destroy(this.resourceBase('newsletters', newsletterId));
  }

  /**
   * List all content variants of a newsletter.
   *
   * @param newsletterId The newsletter's numeric id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` is empty.
   */
  getNewsletterContents(newsletterId: string | number) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    return this.request.get(`${this.resourceBase('newsletters', newsletterId)}/contents`);
  }

  /**
   * Get a single content variant of a newsletter.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param contentId The content variant's numeric id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` or `contentId` is empty.
   */
  getNewsletterContent(newsletterId: string | number, contentId: string | number) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    if (isEmpty(contentId)) {
      throw new MissingParamError('contentId');
    }

    return this.request.get(
      `${this.resourceBase('newsletters', newsletterId)}/contents/${encodeURIComponent(contentId)}`,
    );
  }

  /**
   * Update a content variant of a newsletter.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param contentId The content variant's numeric id.
   * @param data The content fields to update.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` or `contentId` is empty.
   */
  updateNewsletterContent(newsletterId: string | number, contentId: string | number, data: RequestData = {}) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    if (isEmpty(contentId)) {
      throw new MissingParamError('contentId');
    }

    return this.request.put(
      `${this.resourceBase('newsletters', newsletterId)}/contents/${encodeURIComponent(contentId)}`,
      data,
    );
  }

  /**
   * Get metrics for a single newsletter content variant over time.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param contentId The content variant's numeric id.
   * @param options Optional reporting window/filters. See {@link NewsletterMetricsOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` or `contentId` is empty.
   */
  getNewsletterContentMetrics(
    newsletterId: string | number,
    contentId: string | number,
    options: NewsletterMetricsOptions = {},
  ) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    if (isEmpty(contentId)) {
      throw new MissingParamError('contentId');
    }

    const query = buildQueryString({ period: options.period, steps: options.steps });

    return this.request.get(
      `${this.resourceBase('newsletters', newsletterId)}/contents/${encodeURIComponent(contentId)}/metrics${query}`,
    );
  }

  /**
   * Get link (click) metrics for a single newsletter content variant over time.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param contentId The content variant's numeric id.
   * @param options Optional reporting window. See {@link LinkMetricsOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` or `contentId` is empty.
   */
  getNewsletterContentMetricsLinks(
    newsletterId: string | number,
    contentId: string | number,
    options: LinkMetricsOptions = {},
  ) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    if (isEmpty(contentId)) {
      throw new MissingParamError('contentId');
    }

    const query = buildQueryString({ period: options.period, steps: options.steps, unique: options.unique });

    return this.request.get(
      `${this.resourceBase('newsletters', newsletterId)}/contents/${encodeURIComponent(contentId)}/metrics/links${query}`,
    );
  }

  /**
   * Get delivery metrics for a newsletter over time.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param options Optional reporting window/filters. See {@link NewsletterMetricsOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` is empty.
   */
  getNewsletterMetrics(newsletterId: string | number, options: NewsletterMetricsOptions = {}) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    const query = buildQueryString({ period: options.period, steps: options.steps });

    return this.request.get(`${this.resourceBase('newsletters', newsletterId)}/metrics${query}`);
  }

  /**
   * Get link (click) metrics for a newsletter over time.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param options Optional reporting window. See {@link LinkMetricsOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` is empty.
   */
  getNewsletterMetricsLinks(newsletterId: string | number, options: LinkMetricsOptions = {}) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    const query = buildQueryString({ period: options.period, steps: options.steps, unique: options.unique });

    return this.request.get(`${this.resourceBase('newsletters', newsletterId)}/metrics/links${query}`);
  }

  /**
   * Get the individual messages (deliveries) sent by a newsletter.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param options Optional filters/pagination. See {@link NewsletterMessagesOptions}.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` is empty.
   */
  getNewsletterMessages(newsletterId: string | number, options: NewsletterMessagesOptions = {}) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    const query = buildQueryString({
      start: options.start,
      limit: options.limit,
      metric: options.metric,
      type: options.type,
      start_ts: options.start_ts,
      end_ts: options.end_ts,
      get_tracked_responses: options.get_tracked_responses,
    });

    return this.request.get(`${this.resourceBase('newsletters', newsletterId)}/messages${query}`);
  }

  /**
   * Send a newsletter.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param data Optional send settings — e.g. `rate_limit_email_rate`,
   *   `rate_limit_time_period`, `rate_limit_spread`.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` is empty.
   */
  sendNewsletter(newsletterId: string | number, data: RequestData = {}) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    return this.request.post(`${this.resourceBase('newsletters', newsletterId)}/send`, data);
  }

  /**
   * Schedule a newsletter to send later.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param data The schedule settings.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` is empty.
   */
  scheduleNewsletter(newsletterId: string | number, data: RequestData = {}) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    return this.request.post(`${this.resourceBase('newsletters', newsletterId)}/schedule`, data);
  }

  /**
   * Activate a repeatable send (newsletter) so that you can trigger it with
   * {@link APIClient.triggerNewsletter}. Create the repeatable send with `trigger_mode` set to
   * `api` first ({@link APIClient.createNewsletter}); the API does not activate it when you create
   * it. The API takes no request body.
   *
   * The repeatable send needs a valid channel, at least one template, and a sender. Repeatable
   * sends do not support test groups below 100 percent, an automatic winner, timezone match, send
   * time optimization, test recipients, or daily rate limits; change those in the UI before you
   * activate.
   *
   * The API refuses with a `400` when the newsletter is already active, is canceled, was not
   * created with `trigger_mode` `api`, or uses a setting repeatable sends do not support, with a
   * `402` when the workspace's Flex wallet cannot pay for the send, and with a `404` when the
   * newsletter does not exist.
   *
   * @param newsletterId The ID of the repeatable send (newsletter) to activate.
   * @returns The parsed JSON response body (`{ newsletter }`, with `trigger_mode` `api` and
   *   `trigger_activated_at` set to the activation time in Unix seconds).
   * @throws {MissingParamError} If `newsletterId` is empty.
   */
  activateNewsletter(newsletterId: string | number) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    return this.request.post(`${this.resourceBase('newsletters', newsletterId)}/activate`);
  }

  /**
   * Trigger a repeatable send (an API-triggered newsletter) and optionally provide data to
   * populate liquid placeholders in the message. The repeatable send must be active: the API
   * refuses the trigger with a `400` when the newsletter is not an active repeatable send (a
   * one-time send, for example) or is paused, and with a `404` when the newsletter does not
   * exist.
   *
   * `recipients` works as in {@link APIClient.triggerBroadcast}: it may contain one of the
   * fields `ids`, `emails`, `phones`, `per_user_data` or `data_file_url` (with its
   * `*_ignore_missing` / `*_add_duplicates` flags); when present, that field and its flags are
   * sent and any other recipients fields are left out. Otherwise the whole `recipients` object is
   * sent as the `recipients` conditions that define the audience. Each listed person must
   * already exist; the trigger cannot create people. Leave `recipients` out to send to the people
   * who match the conditions of the repeatable send; if it has none, the API refuses the trigger
   * with a `422`.
   *
   * Reference `data` in the message with liquid, as `{{trigger.<property>}}`. By default it can
   * be up to 50KB; for more, send data per person with `per_user_data` or `data_file_url`.
   *
   * `options` sets when the trigger sends, when it expires, how fast it sends and a `filter` that
   * narrows the audience (see {@link NewsletterTriggerOptions}).
   *
   * The parameters are positional: to pass `recipients` without `data`, pass `undefined` for
   * `data`, e.g. `triggerNewsletter(3, undefined, { ids: ['id1'] })`.
   *
   * By default the API accepts 1 trigger request every 10 seconds across all the repeatable
   * sends and broadcasts in the workspace, and up to 5 unfinished triggers per repeatable send;
   * past either limit it refuses the trigger with a `429`.
   *
   * @param newsletterId The ID of the repeatable send (newsletter) to trigger.
   * @param data Liquid `data` for the message.
   * @param recipients Recipient selector. See above.
   * @param options Optional send time, expiry, rate limit and audience filter. See
   *   {@link NewsletterTriggerOptions}.
   * @returns The parsed JSON response body (`{ id }`, the trigger ID to pass to
   *   {@link APIClient.cancelNewsletterTrigger}).
   * @throws {MissingParamError} If `newsletterId` is empty.
   */
  triggerNewsletter(
    newsletterId: string | number,
    data?: RequestData,
    recipients?: Recipients,
    options?: NewsletterTriggerOptions,
  ) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    const payload = buildTriggerPayload(data, recipients, options);

    return this.request.post(`${this.resourceBase('newsletters', newsletterId)}/triggers`, payload);
  }

  /**
   * Cancel a trigger you sent to a repeatable send (newsletter) with
   * {@link APIClient.triggerNewsletter}. The API takes no request body.
   *
   * A trigger that has not started never sends. A trigger that is sending with a rate limit stops
   * at its next batch. Cancelling a trigger that is already cancelled succeeds and returns the
   * time of the first cancel.
   *
   * The API responds `409` when the trigger already ended or expired, or is sending without a
   * rate limit, and `404` when the trigger does not exist for this repeatable send.
   *
   * @param newsletterId The ID of the repeatable send you triggered.
   * @param triggerId The trigger ID returned by `triggerNewsletter`.
   * @returns The parsed JSON response body (`{ id, cancelled_at }`, `cancelled_at` in Unix
   *   seconds).
   * @throws {MissingParamError} If `newsletterId` or `triggerId` is empty.
   */
  cancelNewsletterTrigger(newsletterId: string | number, triggerId: string | number) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    if (isEmpty(triggerId)) {
      throw new MissingParamError('triggerId');
    }

    return this.request.post(
      `${this.resourceBase('newsletters', newsletterId)}/triggers/${encodeURIComponent(triggerId)}/cancel`,
    );
  }

  /**
   * Add a language (translation) to a newsletter.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param data The translation content, including its `language` tag.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` is empty.
   */
  createNewsletterLanguage(newsletterId: string | number, data: RequestData = {}) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    return this.request.post(`${this.resourceBase('newsletters', newsletterId)}/language`, data);
  }

  /**
   * Get a single-language translation of a newsletter.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param language The IETF language tag.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` or `language` is empty.
   */
  getNewsletterLanguage(newsletterId: string | number, language: string) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    if (isEmpty(language)) {
      throw new MissingParamError('language');
    }

    return this.request.get(
      `${this.resourceBase('newsletters', newsletterId)}/language/${encodeURIComponent(language)}`,
    );
  }

  /**
   * Update a single-language translation of a newsletter.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param language The IETF language tag.
   * @param data The translation fields to update.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` or `language` is empty.
   */
  updateNewsletterLanguage(newsletterId: string | number, language: string, data: RequestData = {}) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    if (isEmpty(language)) {
      throw new MissingParamError('language');
    }

    return this.request.put(
      `${this.resourceBase('newsletters', newsletterId)}/language/${encodeURIComponent(language)}`,
      data,
    );
  }

  /**
   * Delete a single-language translation of a newsletter.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param language The IETF language tag.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` or `language` is empty.
   */
  deleteNewsletterLanguage(newsletterId: string | number, language: string) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    if (isEmpty(language)) {
      throw new MissingParamError('language');
    }

    return this.request.destroy(
      `${this.resourceBase('newsletters', newsletterId)}/language/${encodeURIComponent(language)}`,
    );
  }

  /**
   * List a newsletter's A/B test groups.
   *
   * @param newsletterId The newsletter's numeric id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` is empty.
   */
  getNewsletterTestGroups(newsletterId: string | number) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    return this.request.get(`${this.resourceBase('newsletters', newsletterId)}/test_groups`);
  }

  /**
   * Create an A/B test group on a newsletter. The API takes no request body —
   * a new empty test group is created and returned.
   *
   * @param newsletterId The newsletter's numeric id.
   * @returns The parsed JSON response body (the updated newsletter).
   * @throws {MissingParamError} If `newsletterId` is empty.
   */
  createNewsletterTestGroup(newsletterId: string | number) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    return this.request.post(`${this.resourceBase('newsletters', newsletterId)}/test_groups`);
  }

  /**
   * Add a language (translation) to a newsletter test group.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param testGroupId The test group's id.
   * @param data The translation content, including its `language` tag.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId` or `testGroupId` is empty.
   */
  createNewsletterTestGroupLanguage(
    newsletterId: string | number,
    testGroupId: string | number,
    data: RequestData = {},
  ) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    if (isEmpty(testGroupId)) {
      throw new MissingParamError('testGroupId');
    }

    return this.request.post(
      `${this.resourceBase('newsletters', newsletterId)}/test_group/${encodeURIComponent(testGroupId)}/language`,
      data,
    );
  }

  /**
   * Get a single-language translation of a newsletter test group.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param testGroupId The test group's id.
   * @param language The IETF language tag.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId`, `testGroupId`, or `language` is empty.
   */
  getNewsletterTestGroupLanguage(newsletterId: string | number, testGroupId: string | number, language: string) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    if (isEmpty(testGroupId)) {
      throw new MissingParamError('testGroupId');
    }

    if (isEmpty(language)) {
      throw new MissingParamError('language');
    }

    return this.request.get(
      `${this.resourceBase('newsletters', newsletterId)}/test_group/${encodeURIComponent(testGroupId)}/language/${encodeURIComponent(language)}`,
    );
  }

  /**
   * Update a single-language translation of a newsletter test group.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param testGroupId The test group's id.
   * @param language The IETF language tag.
   * @param data The translation fields to update.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId`, `testGroupId`, or `language` is empty.
   */
  updateNewsletterTestGroupLanguage(
    newsletterId: string | number,
    testGroupId: string | number,
    language: string,
    data: RequestData = {},
  ) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    if (isEmpty(testGroupId)) {
      throw new MissingParamError('testGroupId');
    }

    if (isEmpty(language)) {
      throw new MissingParamError('language');
    }

    return this.request.put(
      `${this.resourceBase('newsletters', newsletterId)}/test_group/${encodeURIComponent(testGroupId)}/language/${encodeURIComponent(language)}`,
      data,
    );
  }

  /**
   * Delete a single-language translation of a newsletter test group.
   *
   * @param newsletterId The newsletter's numeric id.
   * @param testGroupId The test group's id.
   * @param language The IETF language tag.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `newsletterId`, `testGroupId`, or `language` is empty.
   */
  deleteNewsletterTestGroupLanguage(newsletterId: string | number, testGroupId: string | number, language: string) {
    if (isEmpty(newsletterId)) {
      throw new MissingParamError('newsletterId');
    }

    if (isEmpty(testGroupId)) {
      throw new MissingParamError('testGroupId');
    }

    if (isEmpty(language)) {
      throw new MissingParamError('language');
    }

    return this.request.destroy(
      `${this.resourceBase('newsletters', newsletterId)}/test_group/${encodeURIComponent(testGroupId)}/language/${encodeURIComponent(language)}`,
    );
  }

  /**
   * List Design Studio folders.
   *
   * @param options Optional filters, sorting, and pagination. See {@link DesignStudioListOptions}.
   * @returns The parsed JSON response body (`{ folders: [...], meta }`).
   */
  listDesignStudioFolders(options: DesignStudioListOptions = {}) {
    const query = buildQueryString({
      parent_folder_id: options.parentFolderId,
      direct_descendants_only: options.directDescendantsOnly,
      sort_by: options.sortBy,
      sort_order: options.sortOrder,
      created_before: options.createdBefore,
      created_after: options.createdAfter,
      updated_before: options.updatedBefore,
      updated_after: options.updatedAfter,
      page: options.page,
      limit: options.limit,
    });

    return this.request.get(`${this.apiRoot}/design_studio/folders${query}`);
  }

  /**
   * Create a Design Studio folder.
   *
   * @param folder The folder definition. `name` is required. See {@link DesignStudioFolderInput}.
   * @returns The parsed JSON response body (`{ folder: {...} }`).
   * @throws {MissingParamError} If `folder` is missing/not an object, or `folder.name` is empty.
   */
  createDesignStudioFolder(folder: DesignStudioFolderInput) {
    if (folder == null || typeof folder !== 'object') {
      throw new MissingParamError('folder');
    }

    if (isEmpty(folder.name)) {
      throw new MissingParamError('folder.name');
    }

    return this.request.post(`${this.apiRoot}/design_studio/folders`, folder);
  }

  /**
   * Get a single Design Studio folder.
   *
   * @param folderId The folder's UUID.
   * @returns The parsed JSON response body (`{ folder: {...} }`).
   * @throws {MissingParamError} If `folderId` is empty.
   */
  getDesignStudioFolder(folderId: string) {
    if (isEmpty(folderId)) {
      throw new MissingParamError('folderId');
    }

    return this.request.get(`${this.apiRoot}/design_studio/folders/${encodeURIComponent(folderId)}`);
  }

  /**
   * Update a Design Studio folder. At least one field must be provided.
   *
   * @param folderId The folder's UUID.
   * @param updates The fields to change. See {@link DesignStudioFolderUpdate}.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `folderId` is empty or `updates` is missing/not an object.
   */
  updateDesignStudioFolder(folderId: string, updates: DesignStudioFolderUpdate) {
    if (isEmpty(folderId)) {
      throw new MissingParamError('folderId');
    }

    if (updates == null || typeof updates !== 'object') {
      throw new MissingParamError('updates');
    }

    return this.request.put(`${this.apiRoot}/design_studio/folders/${encodeURIComponent(folderId)}`, updates);
  }

  /**
   * Delete a Design Studio folder.
   *
   * @param folderId The folder's UUID.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `folderId` is empty.
   */
  deleteDesignStudioFolder(folderId: string) {
    if (isEmpty(folderId)) {
      throw new MissingParamError('folderId');
    }

    return this.request.destroy(`${this.apiRoot}/design_studio/folders/${encodeURIComponent(folderId)}`);
  }

  /**
   * List Design Studio emails.
   *
   * @param options Optional filters, sorting, and pagination. See {@link ListDesignStudioEmailsOptions}.
   * @returns The parsed JSON response body (`{ emails: [...], folders: [...], meta }`).
   */
  listDesignStudioEmails(options: ListDesignStudioEmailsOptions = {}) {
    const query = buildQueryString({
      parent_folder_id: options.parentFolderId,
      direct_descendants_only: options.directDescendantsOnly,
      sort_by: options.sortBy,
      sort_order: options.sortOrder,
      created_before: options.createdBefore,
      created_after: options.createdAfter,
      updated_before: options.updatedBefore,
      updated_after: options.updatedAfter,
      page: options.page,
      limit: options.limit,
      is_template: options.isTemplate,
      has_translations: options.hasTranslations,
      is_linked: options.isLinked,
    });

    return this.request.get(`${this.apiRoot}/design_studio/emails${query}`);
  }

  /**
   * Create a Design Studio email.
   *
   * @param email The email definition. `name` is required. See {@link DesignStudioEmailInput}.
   * @returns The parsed JSON response body (`{ email: {...} }`).
   * @throws {MissingParamError} If `email` is missing/not an object, or `email.name` is empty.
   */
  createDesignStudioEmail(email: DesignStudioEmailInput) {
    if (email == null || typeof email !== 'object') {
      throw new MissingParamError('email');
    }

    if (isEmpty(email.name)) {
      throw new MissingParamError('email.name');
    }

    return this.request.post(`${this.apiRoot}/design_studio/emails`, email);
  }

  /**
   * Get a single Design Studio email.
   *
   * @param emailId The email's UUID.
   * @returns The parsed JSON response body (`{ email: {...} }`).
   * @throws {MissingParamError} If `emailId` is empty.
   */
  getDesignStudioEmail(emailId: string) {
    if (isEmpty(emailId)) {
      throw new MissingParamError('emailId');
    }

    return this.request.get(`${this.apiRoot}/design_studio/emails/${encodeURIComponent(emailId)}`);
  }

  /**
   * Update a Design Studio email. At least one field must be provided.
   *
   * @param emailId The email's UUID.
   * @param updates The fields to change. See {@link DesignStudioEmailUpdate}.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `emailId` is empty or `updates` is missing/not an object.
   */
  updateDesignStudioEmail(emailId: string, updates: DesignStudioEmailUpdate) {
    if (isEmpty(emailId)) {
      throw new MissingParamError('emailId');
    }

    if (updates == null || typeof updates !== 'object') {
      throw new MissingParamError('updates');
    }

    return this.request.put(`${this.apiRoot}/design_studio/emails/${encodeURIComponent(emailId)}`, updates);
  }

  /**
   * Delete a Design Studio email.
   *
   * @param emailId The email's UUID.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `emailId` is empty.
   */
  deleteDesignStudioEmail(emailId: string) {
    if (isEmpty(emailId)) {
      throw new MissingParamError('emailId');
    }

    return this.request.destroy(`${this.apiRoot}/design_studio/emails/${encodeURIComponent(emailId)}`);
  }

  /**
   * List the translations (languages) of a Design Studio email.
   *
   * @param emailId The email's UUID.
   * @returns The parsed JSON response body (`{ email_translations: [...] }`).
   * @throws {MissingParamError} If `emailId` is empty.
   */
  listDesignStudioEmailLanguages(emailId: string) {
    if (isEmpty(emailId)) {
      throw new MissingParamError('emailId');
    }

    return this.request.get(`${this.apiRoot}/design_studio/emails/${encodeURIComponent(emailId)}/languages`);
  }

  /**
   * Create a translation of a Design Studio email. Content blocks you omit are
   * inherited from the default-language email.
   *
   * @param emailId The email's UUID.
   * @param translation The translation definition. `language` is required. See {@link DesignStudioEmailTranslationInput}.
   * @returns The parsed JSON response body (`{ email_translation: {...} }`).
   * @throws {MissingParamError} If `emailId` is empty, `translation` is missing/not an object, or `translation.language` is empty.
   */
  createDesignStudioEmailLanguage(emailId: string, translation: DesignStudioEmailTranslationInput) {
    if (isEmpty(emailId)) {
      throw new MissingParamError('emailId');
    }

    if (translation == null || typeof translation !== 'object') {
      throw new MissingParamError('translation');
    }

    if (isEmpty(translation.language)) {
      throw new MissingParamError('translation.language');
    }

    return this.request.post(
      `${this.apiRoot}/design_studio/emails/${encodeURIComponent(emailId)}/languages`,
      translation,
    );
  }

  /**
   * Get a single-language translation of a Design Studio email.
   *
   * @param emailId The email's UUID.
   * @param language The IETF language tag.
   * @returns The parsed JSON response body (`{ email_translation: {...} }`).
   * @throws {MissingParamError} If `emailId` or `language` is empty.
   */
  getDesignStudioEmailLanguage(emailId: string, language: string) {
    if (isEmpty(emailId)) {
      throw new MissingParamError('emailId');
    }

    if (isEmpty(language)) {
      throw new MissingParamError('language');
    }

    return this.request.get(
      `${this.apiRoot}/design_studio/emails/${encodeURIComponent(emailId)}/languages/${encodeURIComponent(language)}`,
    );
  }

  /**
   * Update a single-language translation of a Design Studio email. At least one field must be provided.
   *
   * @param emailId The email's UUID.
   * @param language The IETF language tag.
   * @param updates The fields to change. See {@link DesignStudioEmailTranslationUpdate}.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `emailId` or `language` is empty, or `updates` is missing/not an object.
   */
  updateDesignStudioEmailLanguage(emailId: string, language: string, updates: DesignStudioEmailTranslationUpdate) {
    if (isEmpty(emailId)) {
      throw new MissingParamError('emailId');
    }

    if (isEmpty(language)) {
      throw new MissingParamError('language');
    }

    if (updates == null || typeof updates !== 'object') {
      throw new MissingParamError('updates');
    }

    return this.request.put(
      `${this.apiRoot}/design_studio/emails/${encodeURIComponent(emailId)}/languages/${encodeURIComponent(language)}`,
      updates,
    );
  }

  /**
   * Delete a single-language translation of a Design Studio email.
   *
   * @param emailId The email's UUID.
   * @param language The IETF language tag.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `emailId` or `language` is empty.
   */
  deleteDesignStudioEmailLanguage(emailId: string, language: string) {
    if (isEmpty(emailId)) {
      throw new MissingParamError('emailId');
    }

    if (isEmpty(language)) {
      throw new MissingParamError('language');
    }

    return this.request.destroy(
      `${this.apiRoot}/design_studio/emails/${encodeURIComponent(emailId)}/languages/${encodeURIComponent(language)}`,
    );
  }

  /**
   * List Design Studio components.
   *
   * @param options Optional filters, sorting, and pagination. See {@link ListDesignStudioComponentsOptions}.
   * @returns The parsed JSON response body (`{ components: [...], folders: [...], meta }`).
   */
  listDesignStudioComponents(options: ListDesignStudioComponentsOptions = {}) {
    const query = buildQueryString({
      parent_folder_id: options.parentFolderId,
      direct_descendants_only: options.directDescendantsOnly,
      sort_by: options.sortBy,
      sort_order: options.sortOrder,
      created_before: options.createdBefore,
      created_after: options.createdAfter,
      updated_before: options.updatedBefore,
      updated_after: options.updatedAfter,
      page: options.page,
      limit: options.limit,
      tag: options.tag,
    });

    return this.request.get(`${this.apiRoot}/design_studio/components${query}`);
  }

  /**
   * Create a Design Studio component.
   *
   * @param component The component definition. `name` and `tag` are required. See {@link DesignStudioComponentInput}.
   * @returns The parsed JSON response body (`{ component: {...} }`).
   * @throws {MissingParamError} If `component` is missing/not an object, or `component.name`/`component.tag` is empty.
   */
  createDesignStudioComponent(component: DesignStudioComponentInput) {
    if (component == null || typeof component !== 'object') {
      throw new MissingParamError('component');
    }

    if (isEmpty(component.name)) {
      throw new MissingParamError('component.name');
    }

    if (isEmpty(component.tag)) {
      throw new MissingParamError('component.tag');
    }

    return this.request.post(`${this.apiRoot}/design_studio/components`, component);
  }

  /**
   * Get a single Design Studio component.
   *
   * @param componentId The component's UUID.
   * @returns The parsed JSON response body (`{ component: {...} }`).
   * @throws {MissingParamError} If `componentId` is empty.
   */
  getDesignStudioComponent(componentId: string) {
    if (isEmpty(componentId)) {
      throw new MissingParamError('componentId');
    }

    return this.request.get(`${this.apiRoot}/design_studio/components/${encodeURIComponent(componentId)}`);
  }

  /**
   * Update a Design Studio component. At least one field must be provided.
   *
   * @param componentId The component's UUID.
   * @param updates The fields to change. See {@link DesignStudioComponentUpdate}.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `componentId` is empty or `updates` is missing/not an object.
   */
  updateDesignStudioComponent(componentId: string, updates: DesignStudioComponentUpdate) {
    if (isEmpty(componentId)) {
      throw new MissingParamError('componentId');
    }

    if (updates == null || typeof updates !== 'object') {
      throw new MissingParamError('updates');
    }

    return this.request.put(`${this.apiRoot}/design_studio/components/${encodeURIComponent(componentId)}`, updates);
  }

  /**
   * Delete a Design Studio component.
   *
   * @param componentId The component's UUID.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `componentId` is empty.
   */
  deleteDesignStudioComponent(componentId: string) {
    if (isEmpty(componentId)) {
      throw new MissingParamError('componentId');
    }

    return this.request.destroy(`${this.apiRoot}/design_studio/components/${encodeURIComponent(componentId)}`);
  }

  /**
   * List uploaded assets (files).
   *
   * @param options Optional folder filter and pagination. See {@link AssetListOptions}.
   * @returns The parsed JSON response body (`{ assets: [...], meta }`).
   */
  listAssets(options: AssetListOptions = {}) {
    const query = buildQueryString({
      parent_folder_id: options.parentFolderId,
      direct_descendants_only: options.directDescendantsOnly,
      page: options.page,
      limit: options.limit,
    });

    return this.request.get(`${this.apiRoot}/assets${query}`);
  }

  /**
   * Upload a file asset (`multipart/form-data`).
   *
   * @param file The file to upload. `data` and `filename` are required. See {@link CreateAssetInput}.
   * @returns The parsed JSON response body (`{ asset: {...} }`).
   * @throws {MissingParamError} If `file` is missing/not an object, or `file.data`/`file.filename` is missing.
   */
  createAsset(file: CreateAssetInput) {
    if (file == null || typeof file !== 'object') {
      throw new MissingParamError('file');
    }

    if (file.data == null) {
      throw new MissingParamError('file.data');
    }

    if (isEmpty(file.filename)) {
      throw new MissingParamError('file.filename');
    }

    // Set the part's Content-Type explicitly. An untyped Blob is serialized as
    // `application/octet-stream`, which the API rejects, so resolve a type from
    // (in order) an explicit `contentType`, the filename extension, or the type
    // already on `data` when it is a Blob. An empty-string `contentType` is
    // treated as absent so it still falls through to derivation.
    const explicitType = isEmpty(file.contentType) ? undefined : file.contentType;
    const contentType =
      explicitType ??
      assetContentTypeForFilename(file.filename) ??
      (file.data instanceof Blob && file.data.type ? file.data.type : undefined);
    const form = new FormData();
    const blob = contentType ? new Blob([file.data], { type: contentType }) : new Blob([file.data]);
    form.append('file', blob, file.filename);

    if (file.name !== undefined) {
      form.append('name', file.name);
    }

    if (file.parentFolderId !== undefined) {
      form.append('parent_folder_id', String(file.parentFolderId));
    }

    return this.request.postForm(`${this.apiRoot}/assets/files`, form);
  }

  /**
   * Get a single asset (file).
   *
   * @param assetId The asset's numeric id.
   * @returns The parsed JSON response body (`{ asset: {...} }`).
   * @throws {MissingParamError} If `assetId` is empty.
   */
  getAsset(assetId: string | number) {
    if (isEmpty(assetId)) {
      throw new MissingParamError('assetId');
    }

    return this.request.get(`${this.apiRoot}/assets/files/${encodeURIComponent(assetId)}`);
  }

  /**
   * Update an asset's name and/or parent folder. At least one field must be provided;
   * the file bytes cannot be changed.
   *
   * @param assetId The asset's numeric id.
   * @param updates The fields to change. See {@link AssetUpdate}.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `assetId` is empty or `updates` is missing/not an object.
   */
  updateAsset(assetId: string | number, updates: AssetUpdate) {
    if (isEmpty(assetId)) {
      throw new MissingParamError('assetId');
    }

    if (updates == null || typeof updates !== 'object') {
      throw new MissingParamError('updates');
    }

    return this.request.put(`${this.apiRoot}/assets/files/${encodeURIComponent(assetId)}`, updates);
  }

  /**
   * Delete an asset (file).
   *
   * @param assetId The asset's numeric id.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `assetId` is empty.
   */
  deleteAsset(assetId: string | number) {
    if (isEmpty(assetId)) {
      throw new MissingParamError('assetId');
    }

    return this.request.destroy(`${this.apiRoot}/assets/files/${encodeURIComponent(assetId)}`);
  }

  /**
   * List asset folders.
   *
   * @param options Optional folder filter and pagination. See {@link AssetListOptions}.
   * @returns The parsed JSON response body (`{ folders: [...], meta }`).
   */
  listAssetFolders(options: AssetListOptions = {}) {
    const query = buildQueryString({
      parent_folder_id: options.parentFolderId,
      direct_descendants_only: options.directDescendantsOnly,
      page: options.page,
      limit: options.limit,
    });

    return this.request.get(`${this.apiRoot}/assets/folders${query}`);
  }

  /**
   * Create an asset folder.
   *
   * @param folder The folder definition. `name` is required. See {@link AssetFolderInput}.
   * @returns The parsed JSON response body (`{ folder: {...} }`).
   * @throws {MissingParamError} If `folder` is missing/not an object, or `folder.name` is empty.
   */
  createAssetFolder(folder: AssetFolderInput) {
    if (folder == null || typeof folder !== 'object') {
      throw new MissingParamError('folder');
    }

    if (isEmpty(folder.name)) {
      throw new MissingParamError('folder.name');
    }

    return this.request.post(`${this.apiRoot}/assets/folders`, folder);
  }

  /**
   * Get a single asset folder.
   *
   * @param folderId The folder's numeric id.
   * @returns The parsed JSON response body (`{ folder: {...} }`).
   * @throws {MissingParamError} If `folderId` is empty.
   */
  getAssetFolder(folderId: string | number) {
    if (isEmpty(folderId)) {
      throw new MissingParamError('folderId');
    }

    return this.request.get(`${this.apiRoot}/assets/folders/${encodeURIComponent(folderId)}`);
  }

  /**
   * Update an asset folder. At least one field must be provided.
   *
   * @param folderId The folder's numeric id.
   * @param updates The fields to change. See {@link AssetFolderUpdate}.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `folderId` is empty or `updates` is missing/not an object.
   */
  updateAssetFolder(folderId: string | number, updates: AssetFolderUpdate) {
    if (isEmpty(folderId)) {
      throw new MissingParamError('folderId');
    }

    if (updates == null || typeof updates !== 'object') {
      throw new MissingParamError('updates');
    }

    return this.request.put(`${this.apiRoot}/assets/folders/${encodeURIComponent(folderId)}`, updates);
  }

  /**
   * Delete an asset folder. The folder must be empty.
   *
   * @param folderId The folder's numeric id.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `folderId` is empty.
   */
  deleteAssetFolder(folderId: string | number) {
    if (isEmpty(folderId)) {
      throw new MissingParamError('folderId');
    }

    return this.request.destroy(`${this.apiRoot}/assets/folders/${encodeURIComponent(folderId)}`);
  }

  /**
   * List the collections in your workspace.
   *
   * @returns The parsed JSON response body (`{ collections: [...] }`).
   */
  listCollections() {
    return this.request.get(`${this.apiRoot}/collections`);
  }

  /**
   * Create a collection. Provide inline `data` or a source `url`, not both.
   *
   * @param collection The collection definition. `name` is required. See {@link CollectionInput}.
   * @returns The parsed JSON response body (`{ collection: {...} }`).
   * @throws {MissingParamError} If `collection` is missing/not an object, or `collection.name` is empty.
   */
  createCollection(collection: CollectionInput) {
    if (collection == null || typeof collection !== 'object') {
      throw new MissingParamError('collection');
    }

    if (isEmpty(collection.name)) {
      throw new MissingParamError('collection.name');
    }

    return this.request.post(`${this.apiRoot}/collections`, collection);
  }

  /**
   * Get a single collection's metadata (name, schema, row count, size).
   *
   * @param collectionId The collection's numeric id.
   * @returns The parsed JSON response body (`{ collection: {...} }`).
   * @throws {MissingParamError} If `collectionId` is empty.
   */
  getCollection(collectionId: string | number) {
    if (isEmpty(collectionId)) {
      throw new MissingParamError('collectionId');
    }

    return this.request.get(`${this.apiRoot}/collections/${encodeURIComponent(collectionId)}`);
  }

  /**
   * Update a collection. Any subset of fields may be provided; `data` and `url` are mutually exclusive.
   *
   * @param collectionId The collection's numeric id.
   * @param updates The fields to change. See {@link CollectionUpdate}.
   * @returns The parsed JSON response body (`{ collection: {...} }`).
   * @throws {MissingParamError} If `collectionId` is empty or `updates` is missing/not an object.
   */
  updateCollection(collectionId: string | number, updates: CollectionUpdate) {
    if (isEmpty(collectionId)) {
      throw new MissingParamError('collectionId');
    }

    if (updates == null || typeof updates !== 'object') {
      throw new MissingParamError('updates');
    }

    return this.request.put(`${this.apiRoot}/collections/${encodeURIComponent(collectionId)}`, updates);
  }

  /**
   * Delete a collection. Fails if the collection is still referenced by a campaign.
   *
   * @param collectionId The collection's numeric id.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `collectionId` is empty.
   */
  deleteCollection(collectionId: string | number) {
    if (isEmpty(collectionId)) {
      throw new MissingParamError('collectionId');
    }

    return this.request.destroy(`${this.apiRoot}/collections/${encodeURIComponent(collectionId)}`);
  }

  /**
   * Get a collection's content — its data rows.
   *
   * Pass `options.keys` to read specific rows by key, or `options.cursor` / `options.limit` to
   * read one page of rows; both return `{ rows: [...], next_cursor? }`. `next_cursor` is the
   * `cursor` for the next page, absent on the last page and on reads by key. The API responds
   * `409` when the collection's rows were replaced since the cursor was read (start again
   * without one), and `422` for `keys` when the collection has no key field.
   *
   * Without `options`, the API returns the whole collection as newline-delimited JSON (one row
   * per line), which parses as JSON only when the collection holds at most one row, and responds
   * `400` when the collection is too large to return whole. Page through larger collections
   * with `options.limit` and `options.cursor`.
   *
   * For a collection with more than one row, use {@link APIClient.getCollectionRows}: it takes
   * the same options and reads the whole collection one line at a time.
   *
   * @param collectionId The collection's numeric id.
   * @param options Optional rows by key or page. See {@link CollectionContentOptions}.
   * @returns The parsed JSON response body: `{ rows: [...], next_cursor? }` when `options` asks
   *   for keys or a page.
   * @throws {MissingParamError} If `collectionId` is empty, or `options.keys` is set but holds no
   *   non-empty key.
   */
  getCollectionContent(collectionId: string | number, options: CollectionContentOptions = {}) {
    if (isEmpty(collectionId)) {
      throw new MissingParamError('collectionId');
    }

    const query = this.collectionContentQuery(options);

    return this.request.get(`${this.apiRoot}/collections/${encodeURIComponent(collectionId)}/content${query}`);
  }

  /**
   * Get a collection's rows as an array, whatever the collection's size.
   *
   * Without `options`, it reads the whole collection, which the API returns as newline-delimited
   * JSON, one row per line, and parses each line as a row. An empty collection gives `[]`. The
   * API responds `400` when the collection is too large to return whole: page through it with
   * `options.limit` and `options.cursor` instead.
   *
   * Pass `options.keys` to read specific rows by key, or `options.cursor` / `options.limit` to
   * read one page of rows, as with {@link APIClient.getCollectionContent}. A page's `next_cursor`
   * is on the returned array; pass it as `cursor` to read the next page. The API responds `409`
   * when the collection's rows were replaced since the cursor was read (start again without
   * one), and `422` for `keys` when the collection has no key field.
   *
   * @param collectionId The collection's numeric id.
   * @param options Optional rows by key or page. See {@link CollectionContentOptions}.
   * @returns The rows. See {@link CollectionRows}.
   * @throws {MissingParamError} If `collectionId` is empty, or `options.keys` is set but holds no
   *   non-empty key.
   */
  getCollectionRows(collectionId: string | number, options: CollectionContentOptions = {}): Promise<CollectionRows> {
    if (isEmpty(collectionId)) {
      throw new MissingParamError('collectionId');
    }

    const query = this.collectionContentQuery(options);

    return this.request
      .getText(`${this.apiRoot}/collections/${encodeURIComponent(collectionId)}/content${query}`)
      .then((body) => (query ? parseCollectionPage(body) : parseCollectionLines(body)));
  }

  // Any parameter turns the read into a page by key or cursor, answered as
  // one JSON object instead of the whole collection.
  private collectionContentQuery(options: CollectionContentOptions) {
    // Each key is its own `keys` parameter: the API splits a lone `keys`
    // value on commas but reads repeated ones whole.
    const params = (options.keys ?? []).filter((key) => key !== '').map((key) => `keys=${encodeURIComponent(key)}`);

    // A `keys` list with no keys left would read the whole collection, not no rows.
    if (options.keys !== undefined && params.length === 0) {
      throw new MissingParamError('keys');
    }

    const page = buildQueryString({ cursor: options.cursor, limit: options.limit });

    if (page) {
      params.push(page.slice(1));
    }

    return params.length > 0 ? `?${params.join('&')}` : '';
  }

  /**
   * Replace a collection's content with a new array of data rows.
   *
   * @param collectionId The collection's numeric id.
   * @param content The full array of row objects to store.
   * @returns The parsed JSON response body (`{ collection: {...} }`).
   * @throws {MissingParamError} If `collectionId` is empty or `content` is not an array.
   */
  updateCollectionContent(collectionId: string | number, content: CollectionRow[]) {
    if (isEmpty(collectionId)) {
      throw new MissingParamError('collectionId');
    }

    if (!Array.isArray(content)) {
      throw new MissingParamError('content');
    }

    // This endpoint takes a top-level JSON array; the transport serializes it
    // as-is. The cast keeps `RequestData` object-shaped for its other callers.
    return this.request.put(
      `${this.apiRoot}/collections/${encodeURIComponent(collectionId)}/content`,
      content as unknown as Record<string, any>,
    );
  }

  /**
   * Write rows to a collection by key, without replacing the whole collection: a row whose key
   * exists replaces it, a new key adds a row, and a row the collection's `delete_field` marks
   * deletes the row with its key. The collection needs a key field. Send inline `data`, a file
   * at a `url`, or a file in a source (`source_id` and `path`).
   *
   * The API queues the write and responds `202` with its `id` and `state`; read the result with
   * {@link APIClient.getCollectionWrite}. It responds `422` when it can't queue the write (no key
   * field, an invalid row in `data`, more than one way or none). A file's rows are checked when
   * the write runs.
   *
   * @param collectionId The collection's numeric id.
   * @param write The rows to write. See {@link CollectionWriteInput}.
   * @returns The parsed JSON response body (`{ write: { id, state } }`).
   * @throws {MissingParamError} If `collectionId` is empty or `write` is missing/not an object.
   */
  submitCollectionWrite(collectionId: string | number, write: CollectionWriteInput) {
    if (isEmpty(collectionId)) {
      throw new MissingParamError('collectionId');
    }

    if (write == null || typeof write !== 'object') {
      throw new MissingParamError('write');
    }

    return this.request.post(`${this.apiRoot}/collections/${encodeURIComponent(collectionId)}/writes`, write);
  }

  /**
   * Get a collection's write: whether it is queued, applied, replaced or failed, and what
   * failed. The API responds `404` when it has no write with this id for the collection.
   *
   * @param collectionId The collection's numeric id.
   * @param writeId The write `id` the API returned when the write was submitted.
   * @returns The parsed JSON response body (`{ write: {...} }`).
   * @throws {MissingParamError} If `collectionId` or `writeId` is empty.
   */
  getCollectionWrite(collectionId: string | number, writeId: string) {
    if (isEmpty(collectionId)) {
      throw new MissingParamError('collectionId');
    }

    if (isEmpty(writeId)) {
      throw new MissingParamError('writeId');
    }

    return this.request.get(
      `${this.apiRoot}/collections/${encodeURIComponent(collectionId)}/writes/${encodeURIComponent(writeId)}`,
    );
  }

  /**
   * Make a collection sync a folder in a collection source: each new or changed file in it is
   * loaded into the collection, its rows saved and deleted by key as a write does, so the
   * collection needs a key field. A collection has one sync; sending it again replaces it.
   * Changing only `poll_hours` keeps the sync's place, and a different source or `prefix` starts
   * it over from the first file. The API responds `422` when the collection has no key field or
   * the source doesn't exist.
   *
   * @param collectionId The collection's numeric id.
   * @param sync The sync. `source_id` is required. See {@link CollectionSyncInput}.
   * @returns The parsed JSON response body (`{ sync: {...} }`).
   * @throws {MissingParamError} If `collectionId` is empty, `sync` is missing/not an object, or
   *   `sync.source_id` is empty.
   */
  setCollectionSync(collectionId: string | number, sync: CollectionSyncInput) {
    if (isEmpty(collectionId)) {
      throw new MissingParamError('collectionId');
    }

    if (sync == null || typeof sync !== 'object') {
      throw new MissingParamError('sync');
    }

    if (isEmpty(sync.source_id)) {
      throw new MissingParamError('sync.source_id');
    }

    return this.request.put(`${this.apiRoot}/collections/${encodeURIComponent(collectionId)}/sync`, sync);
  }

  /**
   * Get a collection's sync: its source, prefix and schedule, its `state` (`active`, or `failed`
   * when the last check stopped at a file it couldn't load), the last file loaded and the last
   * error. The API responds `404` when the collection has no sync.
   *
   * @param collectionId The collection's numeric id.
   * @returns The parsed JSON response body (`{ sync: {...} }`).
   * @throws {MissingParamError} If `collectionId` is empty.
   */
  getCollectionSync(collectionId: string | number) {
    if (isEmpty(collectionId)) {
      throw new MissingParamError('collectionId');
    }

    return this.request.get(`${this.apiRoot}/collections/${encodeURIComponent(collectionId)}/sync`);
  }

  /**
   * List the rows of a collection's synced files that the API couldn't load, sorted by file and
   * then by row. The API responds `404` when the collection has no sync.
   *
   * @param collectionId The collection's numeric id.
   * @param options Optional pagination. See {@link CollectionSyncRejectsOptions}.
   * @returns The parsed JSON response body (`{ rejects: [...], next_cursor? }`; `next_cursor` is
   *   the `cursor` for the next page, absent on the last page).
   * @throws {MissingParamError} If `collectionId` is empty.
   */
  getCollectionSyncRejects(collectionId: string | number, options: CollectionSyncRejectsOptions = {}) {
    if (isEmpty(collectionId)) {
      throw new MissingParamError('collectionId');
    }

    const query = buildQueryString({ cursor: options.cursor, limit: options.limit });

    return this.request.get(`${this.apiRoot}/collections/${encodeURIComponent(collectionId)}/sync/rejects${query}`);
  }

  /**
   * Check a collection's sync folder for new or changed files now, instead of at the next
   * scheduled check. The API responds `202` without waiting for the check, and starts none when
   * one is already running; read the result with {@link APIClient.getCollectionSync}. It responds
   * `404` when the collection has no sync.
   *
   * @param collectionId The collection's numeric id.
   * @returns The parsed JSON response body (`{}`; the API responds `202`).
   * @throws {MissingParamError} If `collectionId` is empty.
   */
  pollCollectionSync(collectionId: string | number) {
    if (isEmpty(collectionId)) {
      throw new MissingParamError('collectionId');
    }

    return this.request.post(`${this.apiRoot}/collections/${encodeURIComponent(collectionId)}/sync/poll`);
  }

  /**
   * Stop a collection's sync and delete its rejected rows. The rows the sync already loaded stay
   * in the collection. The API responds `404` when the collection has no sync.
   *
   * @param collectionId The collection's numeric id.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `collectionId` is empty.
   */
  deleteCollectionSync(collectionId: string | number) {
    if (isEmpty(collectionId)) {
      throw new MissingParamError('collectionId');
    }

    return this.request.destroy(`${this.apiRoot}/collections/${encodeURIComponent(collectionId)}/sync`);
  }

  /**
   * List the cloud storage buckets connected to your workspace as collection sources. The API
   * never returns a source's credentials.
   *
   * @returns The parsed JSON response body (`{ sources: [...] }`).
   */
  listCollectionSources() {
    return this.request.get(`${this.apiRoot}/collections/sources`);
  }

  /**
   * Connect a bucket in Amazon S3, Google Cloud Storage or Azure Blob Storage as a collection
   * source, to write files from it to a collection or sync a folder of it. The credentials need
   * to list and read the bucket: before saving the source, the API lists it under `prefix` and
   * reads the first file it finds, and responds `422` when it can't. The API encrypts the
   * credentials and never returns them.
   *
   * @param source The source. `name`, `provider` and `credentials` are required; `bucket` for
   *   `s3` and `gcs`, `region` for `s3`. See {@link CollectionSourceInput}.
   * @returns The parsed JSON response body (`{ source: {...} }`, without its credentials).
   * @throws {MissingParamError} If `source` is missing/not an object, or `source.name` is empty.
   */
  createCollectionSource(source: CollectionSourceInput) {
    if (source == null || typeof source !== 'object') {
      throw new MissingParamError('source');
    }

    if (isEmpty(source.name)) {
      throw new MissingParamError('source.name');
    }

    return this.request.post(`${this.apiRoot}/collections/sources`, source);
  }

  /**
   * Get a collection source, without its credentials.
   *
   * @param sourceId The source's id.
   * @returns The parsed JSON response body (`{ source: {...} }`).
   * @throws {MissingParamError} If `sourceId` is empty.
   */
  getCollectionSource(sourceId: string) {
    if (isEmpty(sourceId)) {
      throw new MissingParamError('sourceId');
    }

    return this.request.get(`${this.apiRoot}/collections/sources/${encodeURIComponent(sourceId)}`);
  }

  /**
   * Check that a collection source's credentials can still read its bucket, with the same check
   * the API runs when the source is connected. The API responds `422` when they can't, saying
   * whether it couldn't list the bucket or could list it but not read its files.
   *
   * @param sourceId The source's id.
   * @returns The parsed JSON response body (`{ readable: true }`).
   * @throws {MissingParamError} If `sourceId` is empty.
   */
  checkCollectionSource(sourceId: string) {
    if (isEmpty(sourceId)) {
      throw new MissingParamError('sourceId');
    }

    return this.request.post(`${this.apiRoot}/collections/sources/${encodeURIComponent(sourceId)}/check`);
  }

  /**
   * Delete a collection source. Collections written from it keep their rows. A write queued
   * before the delete fails with `source-refused`, and a sync that reads from the source stops
   * with the state `failed`.
   *
   * @param sourceId The source's id.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `sourceId` is empty.
   */
  deleteCollectionSource(sourceId: string) {
    if (isEmpty(sourceId)) {
      throw new MissingParamError('sourceId');
    }

    return this.request.destroy(`${this.apiRoot}/collections/sources/${encodeURIComponent(sourceId)}`);
  }

  /**
   * Search every suppression category for an email address.
   *
   * @param email The email address to search for.
   * @returns The parsed JSON response body (`{ category, suppressions: [...] }`).
   * @throws {MissingParamError} If `email` is empty.
   */
  searchSuppression(email: string) {
    if (isEmpty(email)) {
      throw new MissingParamError('email');
    }

    return this.request.get(`${this.apiRoot}/esp/search_suppression/${encodeURIComponent(email)}`);
  }

  /**
   * List suppressions in a category (offset-based pagination).
   *
   * @param suppressionType One of `blocks`, `bounces`, `spam_reports`, `invalid_emails`.
   * @param options Optional filters and pagination. See {@link SuppressionsOptions}.
   * @returns The parsed JSON response body (`{ category, suppressions: [...] }`).
   * @throws {MissingParamError} If `suppressionType` is empty.
   */
  getSuppressions(suppressionType: SuppressionType, options: SuppressionsOptions = {}) {
    if (isEmpty(suppressionType)) {
      throw new MissingParamError('suppressionType');
    }

    const query = buildQueryString({
      limit: options.limit,
      offset: options.offset,
      email: options.email,
      domain: options.domain,
    });

    return this.request.get(`${this.apiRoot}/esp/suppression/${encodeURIComponent(suppressionType)}${query}`);
  }

  /**
   * List suppressions in a category for a single sending domain (cursor-based pagination).
   *
   * @param domainName The sending domain.
   * @param suppressionType `bounces` or `spam_reports`. The API answers `400` for `blocks` and
   *   `invalid_emails` here; {@link APIClient.getSuppressions} still takes all four.
   * @param options Optional filter and pagination. See {@link DomainSuppressionsOptions}.
   * @returns The parsed JSON response body (`{ category, suppressions: [...], next }`).
   * @throws {MissingParamError} If `domainName` or `suppressionType` is empty.
   */
  getDomainSuppressions(domainName: string, suppressionType: SuppressionType, options: DomainSuppressionsOptions = {}) {
    if (isEmpty(domainName)) {
      throw new MissingParamError('domainName');
    }

    if (isEmpty(suppressionType)) {
      throw new MissingParamError('suppressionType');
    }

    const query = buildQueryString({
      limit: options.limit,
      email: options.email,
      start: options.start,
    });

    return this.request.get(
      `${this.apiRoot}/esp/domains/${encodeURIComponent(domainName)}/suppression/${encodeURIComponent(suppressionType)}${query}`,
    );
  }

  /**
   * Add an email address to a suppression category.
   *
   * @param suppressionType `bounces` or `spam_reports`. The API answers `400` for `blocks` and
   *   `invalid_emails`, which can't be added to.
   * @param email The email address to suppress.
   * @returns The parsed JSON response body.
   * @throws {MissingParamError} If `suppressionType` or `email` is empty.
   */
  createSuppression(suppressionType: SuppressionType, email: string) {
    if (isEmpty(suppressionType)) {
      throw new MissingParamError('suppressionType');
    }

    if (isEmpty(email)) {
      throw new MissingParamError('email');
    }

    return this.request.post(
      `${this.apiRoot}/esp/suppression/${encodeURIComponent(suppressionType)}/${encodeURIComponent(email)}`,
    );
  }

  /**
   * Remove an email address from a suppression category.
   *
   * @param suppressionType `bounces` or `spam_reports`. The API answers `400` for `blocks` and
   *   `invalid_emails`, which can't be removed from.
   * @param email The email address to unsuppress.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `suppressionType` or `email` is empty.
   */
  deleteSuppression(suppressionType: SuppressionType, email: string) {
    if (isEmpty(suppressionType)) {
      throw new MissingParamError('suppressionType');
    }

    if (isEmpty(email)) {
      throw new MissingParamError('email');
    }

    return this.request.destroy(
      `${this.apiRoot}/esp/suppression/${encodeURIComponent(suppressionType)}/${encodeURIComponent(email)}`,
    );
  }

  /**
   * List the reporting webhooks in your workspace.
   *
   * @returns The parsed JSON response body (`{ reporting_webhooks: [...] }`).
   */
  listReportingWebhooks() {
    return this.request.get(`${this.apiRoot}/reporting_webhooks`);
  }

  /**
   * Create a reporting webhook.
   *
   * @param webhook The webhook definition. `endpoint` is required. See {@link ReportingWebhookInput}.
   * @returns The parsed JSON response body (the created webhook).
   * @throws {MissingParamError} If `webhook` is missing/not an object, or `webhook.endpoint` is empty.
   */
  createReportingWebhook(webhook: ReportingWebhookInput) {
    if (webhook == null || typeof webhook !== 'object') {
      throw new MissingParamError('webhook');
    }

    if (isEmpty(webhook.endpoint)) {
      throw new MissingParamError('webhook.endpoint');
    }

    return this.request.post(`${this.apiRoot}/reporting_webhooks`, webhook);
  }

  /**
   * Get a single reporting webhook.
   *
   * @param webhookId The webhook's numeric id.
   * @returns The parsed JSON response body (the webhook).
   * @throws {MissingParamError} If `webhookId` is empty.
   */
  getReportingWebhook(webhookId: string | number) {
    if (isEmpty(webhookId)) {
      throw new MissingParamError('webhookId');
    }

    return this.request.get(`${this.apiRoot}/reporting_webhooks/${encodeURIComponent(webhookId)}`);
  }

  /**
   * Update a reporting webhook. Any subset of fields may be provided.
   *
   * @param webhookId The webhook's numeric id.
   * @param updates The fields to change. See {@link ReportingWebhookUpdate}.
   * @returns The parsed JSON response body (the updated webhook).
   * @throws {MissingParamError} If `webhookId` is empty or `updates` is missing/not an object.
   */
  updateReportingWebhook(webhookId: string | number, updates: ReportingWebhookUpdate) {
    if (isEmpty(webhookId)) {
      throw new MissingParamError('webhookId');
    }

    if (updates == null || typeof updates !== 'object') {
      throw new MissingParamError('updates');
    }

    return this.request.put(`${this.apiRoot}/reporting_webhooks/${encodeURIComponent(webhookId)}`, updates);
  }

  /**
   * Delete a reporting webhook.
   *
   * @param webhookId The webhook's numeric id.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `webhookId` is empty.
   */
  deleteReportingWebhook(webhookId: string | number) {
    if (isEmpty(webhookId)) {
      throw new MissingParamError('webhookId');
    }

    return this.request.destroy(`${this.apiRoot}/reporting_webhooks/${encodeURIComponent(webhookId)}`);
  }

  /**
   * List the snippets in your workspace.
   *
   * @returns The parsed JSON response body (`{ snippets: [...] }`).
   */
  getSnippets() {
    return this.request.get(`${this.apiRoot}/snippets`);
  }

  /**
   * Create a snippet.
   *
   * @param snippet The snippet definition. `name` and `value` are required. See {@link SnippetInput}.
   * @returns The parsed JSON response body (`{ snippet: {...} }`).
   * @throws {MissingParamError} If `snippet` is missing/not an object, or `snippet.name`/`snippet.value` is empty.
   */
  createSnippet(snippet: SnippetInput) {
    if (snippet == null || typeof snippet !== 'object') {
      throw new MissingParamError('snippet');
    }

    if (isEmpty(snippet.name)) {
      throw new MissingParamError('snippet.name');
    }

    if (isEmpty(snippet.value)) {
      throw new MissingParamError('snippet.value');
    }

    return this.request.post(`${this.apiRoot}/snippets`, snippet);
  }

  /**
   * Create or update a snippet (upsert by name).
   *
   * @param snippet The snippet definition. `name` and `value` are required. See {@link SnippetInput}.
   * @returns The parsed JSON response body (`{ snippet: {...} }`).
   * @throws {MissingParamError} If `snippet` is missing/not an object, or `snippet.name`/`snippet.value` is empty.
   */
  updateSnippet(snippet: SnippetInput) {
    if (snippet == null || typeof snippet !== 'object') {
      throw new MissingParamError('snippet');
    }

    if (isEmpty(snippet.name)) {
      throw new MissingParamError('snippet.name');
    }

    if (isEmpty(snippet.value)) {
      throw new MissingParamError('snippet.value');
    }

    return this.request.put(`${this.apiRoot}/snippets`, snippet);
  }

  /**
   * Delete a snippet by name. Fails if the snippet is still in use.
   *
   * @param name The snippet's name.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `name` is empty.
   */
  deleteSnippet(name: string) {
    if (isEmpty(name)) {
      throw new MissingParamError('name');
    }

    return this.request.destroy(`${this.apiRoot}/snippets/${encodeURIComponent(name)}`);
  }

  /**
   * List the sender identities in your workspace.
   *
   * @param options Optional sort, pagination, and hidden filter. See {@link SenderIdentitiesOptions}.
   * @returns The parsed JSON response body (`{ sender_identities: [...], next }`).
   */
  getSenderIdentities(options: SenderIdentitiesOptions = {}) {
    const query = buildQueryString({
      start: options.start,
      limit: options.limit,
      sort: options.sort,
      hidden: options.hidden,
    });

    return this.request.get(`${this.apiRoot}/sender_identities${query}`);
  }

  /**
   * Get a single sender identity.
   *
   * @param senderId The sender identity's numeric id.
   * @returns The parsed JSON response body (`{ sender_identity: {...} }`).
   * @throws {MissingParamError} If `senderId` is empty.
   */
  getSenderIdentity(senderId: string | number) {
    if (isEmpty(senderId)) {
      throw new MissingParamError('senderId');
    }

    return this.request.get(`${this.apiRoot}/sender_identities/${encodeURIComponent(senderId)}`);
  }

  /**
   * List the campaign and newsletter messages that use a sender identity.
   *
   * - `campaigns` holds one id per campaign message that uses the sender. These
   *   identify messages, not campaigns: they are not campaign ids, and not the
   *   action ids {@link APIClient.getCampaignActions} returns.
   * - `sent_newsletters` holds the content ids (a newsletter's `content_ids`,
   *   the variant ids {@link APIClient.getNewsletterContents} returns) of sent
   *   newsletters' variants that used the sender.
   * - `draft_newsletters` holds the content ids of draft newsletters' variants
   *   that use it.
   *
   * A list is `null` when nothing of that kind uses the sender. The API responds
   * `404` (a {@link CustomerIORequestError}) both for a sender that doesn't
   * exist and for one that no campaign or newsletter message uses.
   *
   * @param senderId The sender identity's numeric id.
   * @returns The parsed JSON response body (`{ campaigns, sent_newsletters, draft_newsletters }`).
   * @throws {MissingParamError} If `senderId` is empty.
   */
  getSenderIdentityUsedBy(senderId: string | number) {
    if (isEmpty(senderId)) {
      throw new MissingParamError('senderId');
    }

    return this.request.get(`${this.apiRoot}/sender_identities/${encodeURIComponent(senderId)}/used_by`);
  }

  /**
   * List sent messages (deliveries) across your workspace.
   *
   * @param options Optional filters and pagination. See {@link MessagesOptions}.
   * @returns The parsed JSON response body (`{ messages: [...], next, ... }`).
   */
  getMessages(options: MessagesOptions = {}) {
    const query = buildQueryString({
      start: options.start,
      limit: options.limit,
      drafts: options.drafts,
      metric: options.metric,
      type: options.type,
      campaign_id: options.campaign_id,
      action_id: options.action_id,
      newsletter_id: options.newsletter_id,
      transactional_id: options.transactional_id,
      trigger_id: options.trigger_id,
      template_id: options.template_id,
      content_id: options.content_id,
      start_ts: options.start_ts,
      end_ts: options.end_ts,
      associations: options.associations,
      get_tracked_responses: options.get_tracked_responses,
    });

    return this.request.get(`${this.apiRoot}/messages${query}`);
  }

  /**
   * Get a single sent message (delivery).
   *
   * @param messageId The delivery id (`CIO-Delivery-ID`).
   * @param options Optional response expansions. See {@link MessageOptions}.
   * @returns The parsed JSON response body (`{ message: {...}, ... }`).
   * @throws {MissingParamError} If `messageId` is empty.
   */
  getMessage(messageId: string, options: MessageOptions = {}) {
    if (isEmpty(messageId)) {
      throw new MissingParamError('messageId');
    }

    const query = buildQueryString({
      archived_message: options.archived_message,
      associations: options.associations,
      get_tracked_responses: options.get_tracked_responses,
    });

    return this.request.get(`${this.apiRoot}/messages/${encodeURIComponent(messageId)}${query}`);
  }

  /**
   * Get the archived content of a single sent message.
   *
   * @param messageId The delivery id (`CIO-Delivery-ID`).
   * @returns The parsed JSON response body (`{ archived_message: {...} }`).
   * @throws {MissingParamError} If `messageId` is empty.
   */
  getArchivedMessage(messageId: string) {
    if (isEmpty(messageId)) {
      throw new MissingParamError('messageId');
    }

    return this.request.get(`${this.apiRoot}/messages/${encodeURIComponent(messageId)}/archived_message`);
  }

  /**
   * Start an import: people, events, objects, relationships or devices from a CSV file, or geofences into a geofence set.
   *
   * @param importData The import definition. `data_file_url`, `type` and `name` are required (and the API also requires `geoset_id` for a `geoset` import). See {@link ImportInput}.
   * @returns The parsed JSON response body (`{ import: {...} }`).
   * @throws {MissingParamError} If `importData` is missing/not an object, `data_file_url`/`type` is empty, or `name` is missing or an empty string.
   */
  createImport(importData: ImportInput) {
    if (importData == null || typeof importData !== 'object') {
      throw new MissingParamError('importData');
    }

    if (isEmpty(importData.data_file_url)) {
      throw new MissingParamError('importData.data_file_url');
    }

    if (isEmpty(importData.type)) {
      throw new MissingParamError('importData.type');
    }

    // The API refuses a missing or empty name but accepts one of spaces, so
    // this check doesn't trim.
    if (importData.name == null || importData.name === '') {
      throw new MissingParamError('name');
    }

    return this.request.post(`${this.apiRoot}/imports`, { import: importData });
  }

  /**
   * Get the status of an import.
   *
   * @param importId The import's numeric id.
   * @returns The parsed JSON response body (`{ import: {...} }`).
   * @throws {MissingParamError} If `importId` is empty.
   */
  getImport(importId: string | number) {
    if (isEmpty(importId)) {
      throw new MissingParamError('importId');
    }

    return this.request.get(`${this.apiRoot}/imports/${encodeURIComponent(importId)}`);
  }

  /**
   * Batch-update attribute metadata (up to 100 at a time).
   *
   * @param attributes The attribute updates. Each requires a `name`. See {@link DataIndexAttribute}.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `attributes` is not a non-empty array.
   */
  batchUpdateAttributes(attributes: DataIndexAttribute[]) {
    if (!Array.isArray(attributes) || attributes.length === 0) {
      throw new MissingParamError('attributes');
    }

    return this.request.post(`${this.apiRoot}/data_index/attributes`, { attributes });
  }

  /**
   * Batch-update event metadata (up to 100 at a time).
   *
   * @param events The event updates. Each requires a `name`. See {@link DataIndexEvent}.
   * @returns The parsed JSON response body (empty on success — the API returns 204).
   * @throws {MissingParamError} If `events` is not a non-empty array.
   */
  batchUpdateEvents(events: DataIndexEvent[]) {
    if (!Array.isArray(events) || events.length === 0) {
      throw new MissingParamError('events');
    }

    return this.request.post(`${this.apiRoot}/data_index/events`, { events });
  }

  /**
   * List the workspaces (environments) in your account, with usage counts.
   *
   * @returns The parsed JSON response body (`{ workspaces: [...] }`).
   */
  listWorkspaces() {
    return this.request.get(`${this.apiRoot}/workspaces`);
  }

  /**
   * List the Customer.io egress IP addresses (for allowlisting).
   *
   * @returns The parsed JSON response body (`{ ip_addresses: [...] }`).
   */
  getIpAddresses() {
    return this.request.get(`${this.apiRoot}/info/ip_addresses`);
  }

  /**
   * List the audit log of the workspace your key belongs to: changes to automations, segments,
   * imports and more, newest first. Results cover the audit log history your plan includes.
   * On large workspaces, filter by `object_type` and page with `cursor` rather than raising `limit`.
   *
   * @param options Optional filters and pagination. See {@link AuditLogsOptions}.
   * @returns The parsed JSON response body (`{ data: [...], users: [...], service_accounts, pagination: { limit, sort_order, next_cursor } }`).
   *   `next_cursor` is `0` on the last page, which can still hold entries.
   */
  listAuditLogs(options: AuditLogsOptions = {}) {
    const query = buildQueryString({
      ...this.auditLogQuery(options),
      campaign_id: options.campaign_id,
      campaign_type: options.campaign_type,
    });

    return this.request.get(`${this.apiRoot}/audit_logs${query}`);
  }

  /**
   * Get one audit log entry from the workspace your key belongs to. For an update, the entry
   * includes the fields that changed (`changed_from` / `changed_to`).
   *
   * @param auditLogId The entry's `id`.
   * @returns The parsed JSON response body (`{ data: {...}, user?, service_account? }`).
   * @throws {MissingParamError} If `auditLogId` is empty.
   */
  getAuditLog(auditLogId: string | number) {
    if (isEmpty(auditLogId)) {
      throw new MissingParamError('auditLogId');
    }

    return this.request.get(`${this.apiRoot}/audit_logs/${encodeURIComponent(auditLogId)}`);
  }

  /**
   * List the account-wide audit log: sign-ins and failed sign-ins, team members, roles, API keys
   * and single sign-on (SSO) settings.
   *
   * Needs an audit log key, created by an account admin, and works only while the team member who
   * created it is still an account admin. Other App API keys get a `403`.
   *
   * @param options Optional filters and pagination. See {@link AccountAuditLogsOptions}.
   * @returns The parsed JSON response body, shaped like {@link APIClient.listAuditLogs}'s.
   */
  listAccountAuditLogs(options: AccountAuditLogsOptions = {}) {
    const query = buildQueryString(this.auditLogQuery(options));

    return this.request.get(`${this.apiRoot}/account/audit_logs${query}`);
  }

  /**
   * Get one account audit log entry. Needs an audit log key, like {@link APIClient.listAccountAuditLogs}.
   *
   * @param auditLogId The entry's `id`.
   * @returns The parsed JSON response body (`{ data: {...}, user?, service_account? }`).
   * @throws {MissingParamError} If `auditLogId` is empty.
   */
  getAccountAuditLog(auditLogId: string | number) {
    if (isEmpty(auditLogId)) {
      throw new MissingParamError('auditLogId');
    }

    return this.request.get(`${this.apiRoot}/account/audit_logs/${encodeURIComponent(auditLogId)}`);
  }

  private auditLogQuery(options: AccountAuditLogsOptions) {
    return {
      limit: options.limit,
      sort_order: options.sort_order,
      cursor: options.cursor,
      user_id: options.user_id,
      service_account_id: options.service_account_id,
      ip_addr: options.ip_addr,
      start_time: options.start_time,
      end_time: options.end_time,
      object_type: options.object_type,
      object_id: options.object_id,
      action: options.action,
      attribute_name: options.attribute_name,
    };
  }

  /**
   * Start a live notification (an iOS Live Activity or an Android live notification) for a person.
   * Customer.io creates the activity and returns its `instance_id`, which you pass to
   * {@link APIClient.updateLiveNotification}, {@link APIClient.endLiveNotification} and
   * {@link APIClient.getLiveNotification}.
   *
   * On iOS this is a push-to-start (iOS 17.2 or later): the device needs a push-to-start token for
   * the `notification_type`, which the iOS SDK registers, and the request needs a
   * `push_payload.alert` with a title and body. On Android it's an FCM data message the SDK renders.
   *
   * @param request The activity to start. `identifiers`, `notification_type`, `attributes` and
   *   `content_state` are required. See {@link StartLiveNotificationInput}.
   * @returns The parsed JSON response body (`{ instance_id }`). The activity is queued, so
   *   {@link APIClient.getLiveNotification} can answer `404` for a moment after this returns.
   * @throws {MissingParamError} If `request` or `request.identifiers` is missing/not an object, or
   *   `request.notification_type` is empty.
   */
  startLiveNotification(request: StartLiveNotificationInput) {
    if (request == null || typeof request !== 'object') {
      throw new MissingParamError('request');
    }

    if (request.identifiers == null || typeof request.identifiers !== 'object') {
      throw new MissingParamError('request.identifiers');
    }

    if (isEmpty(request.notification_type)) {
      throw new MissingParamError('request.notification_type');
    }

    return this.request.post(`${this.apiRoot}/live_notifications/start`, request);
  }

  /**
   * Push new content to a running live notification. The device re-renders the activity from the
   * state you send, so send the full content state every time. If you use `stale_date`, send it
   * with every update too: an update without it clears the earlier one.
   *
   * @param request The activity and its new content. `instance_id` and `content_state` are
   *   required. See {@link UpdateLiveNotificationInput}.
   * @returns The parsed JSON response body (`{ instance_id }`).
   * @throws {MissingParamError} If `request` is missing/not an object, or `request.instance_id` is empty.
   */
  updateLiveNotification(request: UpdateLiveNotificationInput) {
    if (request == null || typeof request !== 'object') {
      throw new MissingParamError('request');
    }

    if (isEmpty(request.instance_id)) {
      throw new MissingParamError('request.instance_id');
    }

    return this.request.post(`${this.apiRoot}/live_notifications/update`, request);
  }

  /**
   * End a running live notification, optionally with a final content state to show.
   *
   * On iPhone, the final content can stay on the Lock Screen for up to 4 hours; set
   * `dismissal_date` to choose when iOS removes it. On Android, the SDK normally renders the final
   * content as a non-ongoing notification.
   *
   * @param request The activity to end. `instance_id` is required. See {@link EndLiveNotificationInput}.
   * @returns The parsed JSON response body (`{ instance_id }`).
   * @throws {MissingParamError} If `request` is missing/not an object, or `request.instance_id` is empty.
   */
  endLiveNotification(request: EndLiveNotificationInput) {
    if (request == null || typeof request !== 'object') {
      throw new MissingParamError('request');
    }

    if (isEmpty(request.instance_id)) {
      throw new MissingParamError('request.instance_id');
    }

    return this.request.post(`${this.apiRoot}/live_notifications/end`, request);
  }

  /**
   * Get a live notification's current state, lifecycle timestamps and the status of its most
   * recent delivery.
   *
   * @param instanceId The activity's instance ID, returned by {@link APIClient.startLiveNotification}.
   * @returns The parsed JSON response body (`{ instance_id, notification_type, platform, state,
   *   failure_reason, started_at, ended_at, expires_at, last_delivery }`). `state` is `active`,
   *   `ended`, `expired` or `failed`; `last_delivery` is `{ id, operation, status, source, created_at }` or `null`.
   * @throws {MissingParamError} If `instanceId` is empty.
   */
  getLiveNotification(instanceId: string) {
    if (isEmpty(instanceId)) {
      throw new MissingParamError('instanceId');
    }

    return this.request.get(`${this.apiRoot}/live_notifications/${encodeURIComponent(instanceId)}`);
  }
}

export {
  SendEmailRequest,
  SendPushRequest,
  SendSMSRequest,
  SendWhatsAppRequest,
  SendInboxMessageRequest,
  SendInAppRequest,
} from './api/requests';
