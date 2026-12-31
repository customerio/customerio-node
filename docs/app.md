# App API (`APIClient`)

Method reference for the App API client. See the [README](../README.md) for installation and cross-cutting behavior (regions, retries, and promise handling).

### Transactional API

To use the Customer.io [Transactional API](https://customer.io/docs/transactional-api), import our API client and initialize it with an [app key](https://customer.io/docs/managing-credentials#app-api-keys) and create a request object of your message type.

#### Email

Create a new `SendEmailRequest` object containing:

- `transactional_message_id`: the ID of the transactional message you want to send, or the `body`, `from`, and `subject` of a new message.
- `to`: the email address of your recipients
- an `identifiers` object containing the email and/or `id` of your recipient. If the person you reference by email or ID does not exist, Customer.io creates them. You can leave `identifiers` out when `to` is a single address: Customer.io then uses that address as the person's `email` identifier. Keep it when `to` lists several addresses or uses Liquid; the API answers `400` without it then.
- a `message_data` object containing properties that you want reference in your message using Liquid.
- You can also send attachments with your message with `attach`, but you need to read the file to a buffer (with `fs.readFileSync`, for example); you cannot attach raw, base64-encoded data directly from a variable.

Use `sendEmail` referencing your request to send a transactional message. [Learn more about transactional messages and `SendEmailRequest` properties](https://customer.io/docs/transactional-api).

```javascript
const fs = require("fs");
const { APIClient, SendEmailRequest, RegionUS, RegionEU } = require("customerio-node");
const api = new APIClient("app-key", { region: RegionUS });

const request = new SendEmailRequest({
  to: "person@example.com",
  transactional_message_id: "3",
  message_data: {
    name: "Person",
    items: {
      name: "shoes",
      price: "59.99",
    },
    products: [],
  },
  identifiers: {
    email: "person@example.com",
  },
});

// (optional) attach a file to your message.
// Note that you need to read the file to a buffer;
// you can't simply attach raw, base64-encoded data.
request.attach("receipt.pdf", fs.readFileSync("receipt.pdf"));

api
  .sendEmail(request)
  .then((res) => console.log(res))
  .catch((err) => console.log(err.statusCode, err.message));
```

#### Push

Create a new `SendPushRequest` object containing:

- `transactional_message_id`: the ID or trigger name of the transactional message you want to send.
- an `identifiers` object containing the `id` or `email` of your recipient. If the profile does not exist, Customer.io will create it.

Use `sendPush` referencing your request to send a transactional message. [Learn more about transactional messages and `sendPushRequest` properties](https://customer.io/docs/transactional-api).

```javascript
const { APIClient, SendPushRequest, RegionUS, RegionEU } = require("customerio-node");
const api = new APIClient("app-key", { region: RegionUS });

const request = new SendPushRequest({
  transactional_message_id: "3",
  message_data: {
    name: "Person",
    items: {
      name: "shoes",
      price: "59.99",
    },
    products: [],
  },
  identifiers: {
    id: "2",
  },
});

api
  .sendPush(request)
  .then((res) => console.log(res))
  .catch((err) => console.log(err.statusCode, err.message));
```

#### WhatsApp

Create a new `SendWhatsAppRequest` object containing:

- `transactional_message_id`: the ID or trigger name of the transactional message you want to send.
- an `identifiers` object containing the `id` or `email` of your recipient. If the profile does not exist, Customer.io will create it.
- `to`: an E.164-formatted phone number. Optional only when the referenced `transactional_message_id` already defines it.

Use `sendWhatsApp` referencing your request to send a transactional message. [Learn more about transactional messages](https://customer.io/docs/transactional-api).

```javascript
const { APIClient, SendWhatsAppRequest, RegionUS, RegionEU } = require("customerio-node");
const api = new APIClient("app-key", { region: RegionUS });

const request = new SendWhatsAppRequest({
  to: "+15558675309",
  transactional_message_id: "3",
  message_data: {
    name: "Person",
  },
  identifiers: {
    id: "2",
  },
});

api
  .sendWhatsApp(request)
  .then((res) => console.log(res))
  .catch((err) => console.log(err.statusCode, err.message));
```

#### SMS

Create a new `SendSMSRequest` object containing:

- `transactional_message_id`: the ID or trigger name of the transactional message you want to send.
- an `identifiers` object containing the `id` or `email` of your recipient. If the profile does not exist, Customer.io will create it.
- `to`: the phone number to send the SMS to, in E.164 format (like `+15551234567`) or Liquid that renders to one.
- a `message_data` object containing properties that you want reference in your message using Liquid.

Use `sendSMS` referencing your request to send a transactional message. [Learn more about transactional messages](https://customer.io/docs/transactional-api).

```javascript
const { APIClient, SendSMSRequest, RegionUS, RegionEU } = require("customerio-node");
const api = new APIClient("app-key", { region: RegionUS });

const request = new SendSMSRequest({
  to: "+15558675309",
  transactional_message_id: "3",
  message_data: {
    confirmation_code: "123456",
  },
  identifiers: {
    id: "2",
  },
});

api
  .sendSMS(request)
  .then((res) => console.log(res))
  .catch((err) => console.log(err.statusCode, err.message));
```

#### In-app

Create a new `SendInAppRequest` object containing:

- `transactional_message_id`: the ID or trigger name of the transactional message you want to send.
- an `identifiers` object containing the `id` or `email` of your recipient. If the profile does not exist, Customer.io will create it.
- a `message_data` object containing properties that you want reference in your message using Liquid.

Use `sendInApp` referencing your request to send a transactional message. [Learn more about transactional messages](https://customer.io/docs/transactional-api).

```javascript
const { APIClient, SendInAppRequest, RegionUS, RegionEU } = require("customerio-node");
const api = new APIClient("app-key", { region: RegionUS });

const request = new SendInAppRequest({
  transactional_message_id: "4",
  message_data: {
    order_id: "ORD-5678",
  },
  identifiers: {
    id: "2",
  },
});

api
  .sendInApp(request)
  .then((res) => console.log(res))
  .catch((err) => console.log(err.statusCode, err.message));
```

#### Inbox

Create a new `SendInboxMessageRequest` object containing:

- `transactional_message_id`: the ID or trigger name of the transactional message you want to send.
- an `identifiers` object containing the `id` or `email` of your recipient. If the profile does not exist, Customer.io will create it.
- a `message_data` object containing properties that you want reference in your message using Liquid.

Use `sendInboxMessage` referencing your request to send a transactional message. [Learn more about transactional messages](https://customer.io/docs/transactional-api).

```javascript
const { APIClient, SendInboxMessageRequest, RegionUS, RegionEU } = require("customerio-node");
const api = new APIClient("app-key", { region: RegionUS });

const request = new SendInboxMessageRequest({
  transactional_message_id: "5",
  message_data: {
    order_id: "ORD-5678",
  },
  identifiers: {
    id: "2",
  },
});

api
  .sendInboxMessage(request)
  .then((res) => console.log(res))
  .catch((err) => console.log(err.statusCode, err.message));
```

The one-key `CustomerIO` client from the [README quick start](../README.md#quick-start) has the same `sendSMS`, `sendInApp` and `sendInboxMessage` methods. It takes either a request object like the ones above or its plain options, for example `cio.sendSMS({ to: "+15558675309", transactional_message_id: "3", identifiers: { id: "2" } })`.

### api.triggerBroadcast(campaign_id, data, recipients, options)

Trigger an email broadcast using the broadcast ID. You can also optionally pass along custom data that will be merged with the liquid template, and additional conditions to filter recipients.

```javascript
api.triggerBroadcast(1, { name: "foo" }, { segment: { id: 7 } });
```

You can also use emails or ids to select recipients, and pass optional API parameters such as `email_ignore_missing`.

```javascript
api.triggerBroadcast(1, { name: "foo" }, { emails: ["example@emails.com"], email_ignore_missing: true });
```

Or select recipients by phone number with `phones`, matched to the `phone` attribute of people in your workspace. Include the country code. `phone_ignore_missing` skips numbers that match no one, and `phone_add_duplicates` sends to every person who holds a number; without them, either case fails the trigger. Both flags also apply to the `phone` key in `per_user_data` and `data_file_url` entries.

```javascript
api.triggerBroadcast(1, { name: "foo" }, { phones: ["+12065550101"], phone_ignore_missing: true });
```

[You can learn more about the available recipient fields here](https://customer.io/docs/api/#operation/triggerBroadcast).

Both `data` and `recipients` are optional. Omitting `recipients` sends the broadcast to its configured recipients. Note that the parameters are positional: to pass `recipients` without `data`, pass `undefined` for `data` — passing the recipient selector as the second argument would send it as liquid data instead.

```javascript
api.triggerBroadcast(1); // broadcast's configured recipients
api.triggerBroadcast(1, undefined, { emails: ["example@emails.com"], email_ignore_missing: true });
```

Pass `options` to schedule the send, expire messages that haven't gone out in time, let people in at a fixed rate, or narrow the recipients with a `filter`. All but `filter` work with every recipient form, and leaving `options` out sends the same request as before.

```javascript
api.triggerBroadcast(
  1,
  { name: "foo" },
  { segment: { id: 7 } },
  {
    scheduled_at: 1796128200, // Unix seconds; omit or 0 to send right away
    expires_after: 3600, // discard messages still unsent an hour after the send starts
    rate_limit: { rate: 1000, period: "hour" },
  },
);
```

- `scheduled_at`: Unix timestamp in seconds. The API refuses one more than 5 minutes in the past. `ids`, `emails`, `phones`, `per_user_data` and `data_file_url` fix the audience when you make the request; a segment `recipients` filter is evaluated when the send fires. Cancel a scheduled trigger with `api.cancelBroadcastTrigger` before it fires.
- `expires_after`: seconds after the send starts (`scheduled_at`, or when the API receives the request) past which unsent messages are discarded instead of delivered late, up to 2592000 (30 days). Omit or `0` for no expiry, or for 30 days when `rate_limit` is set.
- `rate_limit`: `{ rate, period, spread }`. `rate` is the most people who enter per `period` (`"minute"`, `"hour"` or `"day"`), from 1 to 10000000. `spread` defaults to `true` (an even pace across the period); `false` lets the whole `rate` in at the start of each period. For a broadcast with one message this is the send rate; later messages in a longer workflow can go out faster.
- `filter`: narrows the recipients to the people who also match it. Combine `segment`, `attribute` and `device_attribute` conditions with `and`, `or` and `not`. A `device_attribute` condition matches a person when any of their devices meets it (`field`, `operator` `"eq"` or `"exists"`, `value` with `"eq"`, optional `inverse`); `{ field: "id", operator: "exists" }` means "has a device". It needs a segment `recipients` filter or a non-empty `ids`, `emails`, `phones`, `per_user_data` or `data_file_url` list to narrow: the API refuses it without one, since the broadcast's configured recipients can't be narrowed. It is checked when the send fires.

```javascript
// Send to these people, but only the ones with a device.
api.triggerBroadcast(
  1,
  undefined,
  { ids: ["1", "2"] },
  { filter: { device_attribute: { field: "id", operator: "exists" } } },
);
```

#### Options

- **id**: String or number (required)
- **data**: Object (optional)
- **recipients**: Object (optional)
- **options**: Object (optional): `scheduled_at`, `expires_after`, `rate_limit`, `filter`

### api.getCustomersByEmail(email)

Returns customer object with given email.

```javascript
api.getCustomersByEmail("test@test.com");
```

[You can learn more about the available recipient fields here](https://customer.io/docs/api/#operation/getPeopleEmail).

#### Options

- **email**: String (required)

### api.getAttributes(id, id_type)

Returns a list of attributes for a customer profile.

```javascript
api.getAttributes("1", "id");
```

OR

```javascript
const { IdentifierType } = require("customerio-node");

api.getAttributes("1", IdentifierType.ID);
```

[You can learn more about the available recipient fields here](https://customer.io/docs/api/#operation/getPersonAttributes).

#### Options

- **id**: Customer identifier, String or number (required)
- **id_type**: One of the ID types - "id" / "email" / "cio_id" / "phone" (default is "id"). Pass a phone number in E.164 format, like `+14155552671`; the API takes `phone` only when it is enabled as an identifier in your workspace settings

### api.getCustomerActivities(customerId, options)

Look up a person's activities (events, attribute changes, message activity, etc.).

```javascript
api.getCustomerActivities("1", { type: "event", name: "purchase", limit: 50 });
```

#### Options

- **customerId**: Customer identifier, String or number (required)
- **options**: Object (optional)
  - _idType_: One of "id" / "email" / "cio_id" / "phone" (defaults to "id")
  - _start_: Pagination cursor from a previous page's `next`
  - _limit_: Maximum number of results
  - _type_: Filter to a single [activity type](https://docs.customer.io/api/app/#operation/listCustomerActivities)
  - _name_: Filter to activities with this name

### api.getCustomerMessages(customerId, options)

Look up messages sent to a person.

```javascript
api.getCustomerMessages("1", { start_ts: 1719792000, end_ts: 1719878400 });
```

#### Options

- **customerId**: Customer identifier, String or number (required)
- **options**: Object (optional) — `idType`, `start`, `limit`, and `start_ts` / `end_ts` Unix timestamp bounds

### api.getCustomerRelationships(customerId, options, idType)

Look up a person's relationships to objects.

```javascript
api.getCustomerRelationships("1", { limit: 20 });
api.getCustomerRelationships("person@example.com", {}, IdentifierType.Email);
```

#### Options

- **customerId**: Customer identifier, String or number (required)
- **options**: Object (optional) — `start`, `limit`
- **idType**: One of the ID types - "id" / "email" / "cio_id" / "phone" (default is "id")

### api.getCustomerSegments(customerId, idType)

Look up the segments a person belongs to.

```javascript
api.getCustomerSegments("1", IdentifierType.Id);
```

#### Options

- **customerId**: Customer identifier, String or number (required)
- **idType**: One of "id" / "email" / "cio_id" / "phone" (default is "id")

### api.getCustomerSubscriptionPreferences(customerId, options)

Look up a person's subscription (topic) preferences.

```javascript
api.getCustomerSubscriptionPreferences("1", { language: "es-ES" });
```

#### Options

- **customerId**: Customer identifier, String or number (required)
- **options**: Object (optional) — `idType`, and `language` (an IETF language tag used to localize topic names)

### api.getCustomerOptouts(customerId)

Look up the senders and channels a person has opted out of, across all channels.

```javascript
api.getCustomerOptouts("1");
```

#### Options

- **customerId**: The person's `id` or `cio_id`, String or number (required)

### api.updateCustomerOptouts(customerId, optouts)

Opt a person out of, or back in to, specific senders and channels. The change is processed asynchronously.

```javascript
api.updateCustomerOptouts("1", [{ from: "+15551234567", optout: true, channel: "sms" }]);
```

#### Options

- **customerId**: The person's `id` or `cio_id`, String or number (required)
- **optouts**: A non-empty array of `{ from, optout, channel }` entries (required); `channel` is "sms" / "whatsapp" (the API defaults to "sms")

### api.listOptouts(options)

List the people in your workspace who have opted out of a sender, across all channels (SMS and WhatsApp). Each entry is one person with the senders and channels they've opted out of.

```javascript
api.listOptouts({ from: "+15551234567", limit: 100 });
```

#### Options

- **options**: Object (optional) — `from` (only people opted out of this sender, on any channel), `start` (the `next` value from the previous page), `limit` (default 100, max 1000)

### api.searchCustomers(filter, options)

Search for people matching a filter expression.

```javascript
api.searchCustomers({ and: [{ segment: { id: 7 } }] }, { limit: 100 });
```

#### Options

- **filter**: A segment/attribute filter expression (and/or/not) (required)
- **options**: Object (optional) — `start`, `limit`

### api.getCustomersAttributes(ids, idType)

Look up attributes and devices for a set of people in one request.

```javascript
api.getCustomersAttributes(["1", "2", "3"]);
api.getCustomersAttributes(["a@example.com"], IdentifierType.Email);
```

#### Options

- **ids**: A non-empty array of customer identifiers (required)
- **idType**: One of "id" / "email" / "cio_id" / "phone" (optional); every value in `ids` must be this kind

### api.getObjectAttributes(objectTypeId, objectId, idType)

Get an object's attributes.

```javascript
api.getObjectAttributes(1, "acme", "object_id");
```

#### Options

- **objectTypeId**: The object type's numeric id (required)
- **objectId**: The object's identifier value (required)
- **idType**: One of "object_id" / "cio_object_id" (defaults to "object_id")

### api.getObjectRelationships(objectTypeId, objectId, options)

Get an object's relationships to people.

```javascript
api.getObjectRelationships(1, "acme", { limit: 20 });
```

#### Options

- **objectTypeId**: The object type's numeric id (required)
- **objectId**: The object's identifier value (required)
- **options**: Object (optional) — `idType` ("object_id" / "cio_object_id"), `start`, `limit`

### api.findObjects(objectTypeId, filter, options)

Find objects of a given type matching a filter expression.

```javascript
api.findObjects(1, { and: [{ attribute: { field: "plan", operator: "eq", value: "pro" } }] });
```

#### Options

- **objectTypeId**: The object type's numeric id (required)
- **filter**: A filter expression (and/or/not) (required)
- **options**: Object (optional) — `start`, `limit`

### api.listObjectTypes()

List the object types defined in your workspace.

```javascript
api.listObjectTypes();
```

### api.listActivities(options)

List activities across your workspace.

```javascript
api.listActivities({ type: "event", customerId: "1", idType: IdentifierType.Id });
```

#### Options

- **options**: Object (optional) — `start`, `limit`, `type`, `name`, `deleted`, `customerId`, `idType`

### api.listSegments()

List the segments in your workspace.

```javascript
api.listSegments();
```

### api.createSegment(segment)

Create a manual segment.

```javascript
api.createSegment({ name: "VIPs", description: "High-value customers" });
```

#### Options

- **segment**: Object (required) — `name` (required) and optional `description`

### api.getSegment(segmentId)

Get a single segment's metadata.

```javascript
api.getSegment(7);
```

#### Options

- **segmentId**: The segment's numeric id (required)

### api.deleteSegment(segmentId)

Delete a manual segment.

```javascript
api.deleteSegment(7);
```

#### Options

- **segmentId**: The segment's numeric id (required)

### api.getSegmentCustomerCount(segmentId)

Get the number of people in a segment.

```javascript
api.getSegmentCustomerCount(7);
```

#### Options

- **segmentId**: The segment's numeric id (required)

### api.getSegmentMembership(segmentId, options)

List the people who belong to a segment.

```javascript
api.getSegmentMembership(7, { limit: 100 });
```

#### Options

- **segmentId**: The segment's numeric id (required)
- **options**: Object (optional) — `start`, `limit`

### api.getSegmentUsedBy(segmentId)

Get the campaigns, newsletters, and other resources that use a segment.

```javascript
api.getSegmentUsedBy(7);
```

#### Options

- **segmentId**: The segment's numeric id (required)

### api.listSubscriptionTopics()

List the subscription topics defined in your workspace.

```javascript
api.listSubscriptionTopics();
```

### api.listSubscriptionChannels()

List the subscription channels configured in your workspace.

```javascript
api.listSubscriptionChannels();
```

### api.getSubscriptionCenterToken(customerId)

Generate a subscription center token for a person, used to authenticate a hosted subscription-center link.

```javascript
api.getSubscriptionCenterToken("1");
```

#### Options

- **customerId**: The person's identifier value (required)

### api.listTransactionalMessages()

List the transactional messages in your workspace.

```javascript
api.listTransactionalMessages();
```

### api.getTransactionalMessage(transactionalId)

Get a single transactional message's metadata.

```javascript
api.getTransactionalMessage(3);
```

#### Options

- **transactionalId**: The transactional message's numeric id (required)

### api.getTransactionalMessageContents(transactionalId)

List all content variants of a transactional message.

```javascript
api.getTransactionalMessageContents(3);
```

#### Options

- **transactionalId**: The transactional message's numeric id (required)

### api.getTransactionalMessageContent(transactionalId, contentId)

Get a single content variant (translation) of a transactional message by its id.

```javascript
api.getTransactionalMessageContent(3, 5);
```

#### Options

- **transactionalId**: The transactional message's numeric id (required)
- **contentId**: The content variant's numeric id (required)

### api.getTransactionalMessageLanguage(transactionalId, language)

Get a single-language translation of a transactional message.

```javascript
api.getTransactionalMessageLanguage(3, "en-US");
```

#### Options

- **transactionalId**: The transactional message's numeric id (required)
- **language**: The IETF language tag of the translation (required)

### api.updateTransactionalMessageLanguage(transactionalId, language, data)

Update a single-language translation of a transactional message.

```javascript
api.updateTransactionalMessageLanguage(3, "en-US", { subject: "Welcome!" });
```

#### Options

- **transactionalId**: The transactional message's numeric id (required)
- **language**: The IETF language tag of the translation (required)
- **data**: The translation fields to update

### api.getTransactionalMessageDeliveries(transactionalId, options)

Get the individual deliveries (sends) of a transactional message.

```javascript
api.getTransactionalMessageDeliveries(3, { metric: "delivered", limit: 50 });
```

#### Options

- **transactionalId**: The transactional message's numeric id (required)
- **options**: Object (optional) — `start`, `limit`, `metric`, `start_ts`, `end_ts`, `get_tracked_responses`

### api.getTransactionalMessageMetrics(transactionalId, options)

Get delivery metrics for a transactional message over time.

```javascript
api.getTransactionalMessageMetrics(3, { period: "days", steps: 14 });
```

#### Options

- **transactionalId**: The transactional message's numeric id (required)
- **options**: Object (optional) — `period` ("hours" / "days" / "weeks" / "months"), `steps`

### api.getTransactionalMessageLinkMetrics(transactionalId, options)

Get link (click) metrics for a transactional message over time.

```javascript
api.getTransactionalMessageLinkMetrics(3, { period: "weeks", steps: 4, unique: true });
```

#### Options

- **transactionalId**: The transactional message's numeric id (required)
- **options**: Object (optional) — `period`, `steps`, `unique`

### api.updateTransactionalMessageContent(transactionalId, contentId, data)

Update a transactional message's content variant.

```javascript
api.updateTransactionalMessageContent(3, 5, { body: "Updated body" });
```

#### Options

- **transactionalId**: The transactional message's numeric id (required)
- **contentId**: The content variant's numeric id (required)
- **data**: The content fields to update

### api.listExports()

Return a list of your exports. Exports are point-in-time people or campaign metrics.

```javascript
api.listExports();
```

### api.getExport(export_id)

Return information about a specific export.

```javascript
api.getExport(1);
```

#### Options

- **export_id**: String or number (required)

### api.downloadExport(export_id)

This endpoint returns a signed link to download an export. The link expires after 15 minutes.

```javascript
api.downloadExport(1);
```

#### Options

- **export_id**: String or number (required)

### api.createCustomersExport(filters, attributes)

Provide filters and attributes describing the customers you want to export. This endpoint returns export metadata; use the /exports/{export_id}/endpoint to download your export.

```javascript
api.createCustomersExport({
  and: [
    {
      segment: {
        id: 3,
      },
    },
  ],
});
api.createCustomersExport({ and: [{ segment: { id: 3 } }] }, ["email", "plan"]);
```

#### Options

- **filters**: Object (required)
- **attributes**: Array of person attribute names to include as extra columns (optional)

You can read more about the filter object syntax on the [export customer data](https://customer.io/docs/api/#operation/exportPeopleData) docs.

### api.createDeliveriesExport(newsletter_id, options)

Provide filters and attributes describing the customers you want to export. This endpoint returns export metadata; use the /exports/{export_id}/endpoint to download your export.

```javascript
api.createDeliveriesExport(1, {
  start: 1666950084,
  end: 1666950084,
  attributes: ["attr_one"],
  metric: "attempted",
  drafts: false,
});
api.createDeliveriesExport(1, { template_id: 5 });
```

#### Options

- **newsletter_id**: String or number (required)
- **options**: Object (optional) with `start`, `end`, `attributes`, `metric`, `drafts`, and `template_id` (restrict the export to one message template of the send)

You can read more about the available options on the [export deliveries data](https://customer.io/docs/api/#operation/exportDeliveriesData) docs.

### api.createMessageDeliveriesExport(scope, options)

Start an export of the deliveries of one campaign, campaign action or transactional message, without a newsletter id. This endpoint returns export metadata; use the /exports/{export_id}/endpoint to download your export.

```javascript
api.createMessageDeliveriesExport({ campaign_id: 46 });
api.createMessageDeliveriesExport({ transactional_message_id: 22 }, { metric: "delivered" });
```

#### Options

- **scope**: Object (required) with exactly one of `campaign_id`, `action_id` or `transactional_message_id`
- **options**: Object (optional) with `start`, `end`, `attributes`, `metric` and `drafts`

### api.listCampaigns()

List the campaigns in your workspace.

```javascript
api.listCampaigns();
```

### api.getCampaign(campaignId)

Get a single campaign's metadata.

```javascript
api.getCampaign(9);
```

#### Options

- **campaignId**: The campaign's numeric id (required)

### api.getCampaignActions(campaignId, options)

List a campaign's actions.

```javascript
api.getCampaignActions(9, { start: "cursor" });
```

#### Options

- **campaignId**: The campaign's numeric id (required)
- **options**: Object (optional) — `start` (pagination cursor)

### api.getCampaignAction(campaignId, actionId)

Get a single action of a campaign.

```javascript
api.getCampaignAction(9, 2);
```

#### Options

- **campaignId**: The campaign's numeric id (required)
- **actionId**: The action's numeric id (required)

### api.updateCampaignAction(campaignId, actionId, data)

Update an action of a campaign.

```javascript
api.updateCampaignAction(9, 2, { body: "Updated body" });
```

#### Options

- **campaignId**: The campaign's numeric id (required)
- **actionId**: The action's numeric id (required)
- **data**: The action fields to update

### api.getCampaignActionLanguage(campaignId, actionId, language)

Get a single-language translation of a campaign action.

```javascript
api.getCampaignActionLanguage(9, 2, "en-US");
```

#### Options

- **campaignId**: The campaign's numeric id (required)
- **actionId**: The action's numeric id (required)
- **language**: The IETF language tag (required)

### api.updateCampaignActionLanguage(campaignId, actionId, language, data)

Update a single-language translation of a campaign action.

```javascript
api.updateCampaignActionLanguage(9, 2, "fr", { subject: "Bonjour" });
```

#### Options

- **campaignId**: The campaign's numeric id (required)
- **actionId**: The action's numeric id (required)
- **language**: The IETF language tag (required)
- **data**: The translation fields to update

### api.getCampaignActionMetrics(campaignId, actionId, options)

Get metrics for a single campaign action over time. Aggregated across all channels (no `type` filter).

```javascript
api.getCampaignActionMetrics(9, 2, { version: "2", period: "days", steps: 7 });
```

#### Options

- **campaignId**: The campaign's numeric id (required)
- **actionId**: The action's numeric id (required)
- **options**: Object (optional) — `version` ("1" / "2"), `res`, `tz`, `start`, `end`, `period`, `steps`

### api.getCampaignActionMetricsLinks(campaignId, actionId, options)

Get link (click) metrics for a single campaign action over time.

```javascript
api.getCampaignActionMetricsLinks(9, 2, { period: "weeks", steps: 4, unique: true });
```

#### Options

- **campaignId**: The campaign's numeric id (required)
- **actionId**: The action's numeric id (required)
- **options**: Object (optional) — `period`, `steps`, `unique`

### api.getCampaignMetrics(campaignId, options)

Get delivery metrics for a campaign over time.

```javascript
api.getCampaignMetrics(9, { version: "1", res: "daily", start: 1719792000, end: 1719878400 });
```

#### Options

- **campaignId**: The campaign's numeric id (required)
- **options**: Object (optional) — `version` ("1" / "2"), `type`, `res`, `tz`, `start`, `end`, `period`, `steps`

### api.getCampaignMetricsLinks(campaignId, options)

Get link (click) metrics for a campaign over time.

```javascript
api.getCampaignMetricsLinks(9, { period: "days", steps: 30, unique: true });
```

#### Options

- **campaignId**: The campaign's numeric id (required)
- **options**: Object (optional) — `period`, `steps`, `unique`

### api.getCampaignJourneyMetrics(campaignId, options)

Get a campaign's journey metrics (per-step conversion funnel) over a window.

```javascript
api.getCampaignJourneyMetrics(9, { start: 1719792000, end: 1719878400, res: "daily" });
```

#### Options

- **campaignId**: The campaign's numeric id (required)
- **options**: Object (required) — `start`, `end`, and `res` are all required

### api.getCampaignMessages(campaignId, options)

Get the individual messages (deliveries) sent by a campaign.

```javascript
api.getCampaignMessages(9, { type: "email", metric: "delivered", limit: 50 });
```

#### Options

- **campaignId**: The campaign's numeric id (required)
- **options**: Object (optional) — `start`, `limit`, `type`, `metric`, `drafts`, `start_ts`, `end_ts`, `get_tracked_responses`

### api.getBroadcastTriggerStatus(broadcastId, triggerId)

Get the status of an API-triggered broadcast run. Pairs with `api.triggerBroadcast`.

```javascript
api.getBroadcastTriggerStatus(1, 5);
```

#### Options

- **broadcastId**: The broadcast (campaign) id (required)
- **triggerId**: The trigger id returned by `triggerBroadcast` (required)

### api.getBroadcastTriggerErrors(broadcastId, triggerId, options)

Get the per-recipient errors for an API-triggered broadcast run.

```javascript
api.getBroadcastTriggerErrors(1, 5, { limit: 100 });
```

#### Options

- **broadcastId**: The broadcast (campaign) id (required)
- **triggerId**: The trigger id (required)
- **options**: Object (optional) — `start`, `limit`

### api.cancelBroadcastTrigger(broadcastId, triggerId)

Cancel a broadcast trigger scheduled with `scheduled_at` before it fires. A trigger with a `rate_limit` can also be cancelled while it sends: no more people enter the broadcast, and people who already entered continue. The broadcast itself isn't cancelled, so you can trigger it again. Returns the trigger with `cancelled_at` set.

```javascript
api.cancelBroadcastTrigger(1, 5);
```

The API responds `409` if the trigger is resolving its audience, sending without a `rate_limit`, or already sent.

#### Options

- **broadcastId**: The broadcast (campaign) id (required)
- **triggerId**: The trigger id returned by `triggerBroadcast` (required)

### api.listBroadcasts()

List the broadcasts in your workspace.

```javascript
api.listBroadcasts();
```

### api.getBroadcast(broadcastId)

Get a single broadcast's metadata.

```javascript
api.getBroadcast(4);
```

#### Options

- **broadcastId**: The broadcast's numeric id (required)

### api.getBroadcastActions(broadcastId)

List a broadcast's actions.

```javascript
api.getBroadcastActions(4);
```

#### Options

- **broadcastId**: The broadcast's numeric id (required)

### api.getBroadcastAction(broadcastId, actionId)

Get a single action of a broadcast.

```javascript
api.getBroadcastAction(4, 2);
```

#### Options

- **broadcastId**: The broadcast's numeric id (required)
- **actionId**: The action's numeric id (required)

### api.updateBroadcastAction(broadcastId, actionId, data)

Update an action of a broadcast.

```javascript
api.updateBroadcastAction(4, 2, { body: "Updated body" });
```

#### Options

- **broadcastId**: The broadcast's numeric id (required)
- **actionId**: The action's numeric id (required)
- **data**: The action fields to update

### api.getBroadcastActionLanguage(broadcastId, actionId, language)

Get a single-language translation of a broadcast action.

```javascript
api.getBroadcastActionLanguage(4, 2, "en-US");
```

#### Options

- **broadcastId**: The broadcast's numeric id (required)
- **actionId**: The action's numeric id (required)
- **language**: The IETF language tag (required)

### api.updateBroadcastActionLanguage(broadcastId, actionId, language, data)

Update a single-language translation of a broadcast action.

```javascript
api.updateBroadcastActionLanguage(4, 2, "fr", { subject: "Bonjour" });
```

#### Options

- **broadcastId**: The broadcast's numeric id (required)
- **actionId**: The action's numeric id (required)
- **language**: The IETF language tag (required)
- **data**: The translation fields to update

### api.getBroadcastActionMetrics(broadcastId, actionId, options)

Get metrics for a single broadcast action over time. Aggregated across all channels (no `type` filter).

```javascript
api.getBroadcastActionMetrics(4, 2, { period: "days", steps: 7 });
```

#### Options

- **broadcastId**: The broadcast's numeric id (required)
- **actionId**: The action's numeric id (required)
- **options**: Object (optional) — `period`, `steps`

### api.getBroadcastActionMetricsLinks(broadcastId, actionId, options)

Get link (click) metrics for a single broadcast action over time.

```javascript
api.getBroadcastActionMetricsLinks(4, 2, { period: "weeks", steps: 4, unique: true });
```

#### Options

- **broadcastId**: The broadcast's numeric id (required)
- **actionId**: The action's numeric id (required)
- **options**: Object (optional) — `period`, `steps`, `unique`

### api.getBroadcastMetrics(broadcastId, options)

Get delivery metrics for a broadcast over time.

```javascript
api.getBroadcastMetrics(4, { period: "days", steps: 30, type: "email" });
```

#### Options

- **broadcastId**: The broadcast's numeric id (required)
- **options**: Object (optional) — `period`, `steps`, `type`

### api.getBroadcastMetricsLinks(broadcastId, options)

Get link (click) metrics for a broadcast over time.

```javascript
api.getBroadcastMetricsLinks(4, { period: "days", steps: 30, unique: true });
```

#### Options

- **broadcastId**: The broadcast's numeric id (required)
- **options**: Object (optional) — `period`, `steps`, `unique`

### api.getBroadcastMessages(broadcastId, options)

Get the individual messages (deliveries) sent by a broadcast.

```javascript
api.getBroadcastMessages(4, { metric: "delivered", type: "email", limit: 50 });
```

#### Options

- **broadcastId**: The broadcast's numeric id (required)
- **options**: Object (optional) — `start`, `limit`, `metric`, `type`, `start_ts`, `end_ts`, `get_tracked_responses`

### api.getBroadcastTriggers(broadcastId)

List the API triggers fired for a broadcast.

```javascript
api.getBroadcastTriggers(4);
```

#### Options

- **broadcastId**: The broadcast's numeric id (required)

### api.listNewsletters(options)

List the newsletters in your workspace.

```javascript
api.listNewsletters({ limit: 25, sort: "desc" });
```

#### Options

- **options**: Object (optional) — `start`, `limit`, `sort` ("asc" / "desc")

### api.createNewsletter(data)

Create a newsletter. Both `name` and `recipients` (an audience filter) are required.

```javascript
api.createNewsletter({
  name: "Weekly digest",
  // Segment conditions sit in an `or` array inside one outer `and` array.
  recipients: { and: [{ or: [{ segment: { id: 7 } }] }] },
});
```

#### Options

- **data**: The newsletter definition
  - _name_: The newsletter's name, ≤190 characters (required)
  - _recipients_: An audience filter selecting who receives the newsletter (required)
  - _trigger_mode_: `"api"` to create a repeatable send that you trigger through the API, or `"none"` (the default) for a one-time send. A repeatable send is not active when you create it; see `activateNewsletter`
  - Additional fields may be required depending on configuration (e.g. channel-specific `subject`/`body`, or `subscription_topic_id` when the subscription center is enabled)

### api.getNewsletter(newsletterId)

Get a single newsletter's metadata.

```javascript
api.getNewsletter(8);
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)

### api.deleteNewsletter(newsletterId)

Delete a newsletter.

```javascript
api.deleteNewsletter(8);
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)

### api.getNewsletterContents(newsletterId)

List all content variants of a newsletter.

```javascript
api.getNewsletterContents(8);
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)

### api.getNewsletterContent(newsletterId, contentId)

Get a single content variant of a newsletter.

```javascript
api.getNewsletterContent(8, 3);
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **contentId**: The content variant's numeric id (required)

### api.updateNewsletterContent(newsletterId, contentId, data)

Update a content variant of a newsletter.

```javascript
api.updateNewsletterContent(8, 3, { subject: "Updated subject" });
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **contentId**: The content variant's numeric id (required)
- **data**: The content fields to update

### api.getNewsletterContentMetrics(newsletterId, contentId, options)

Get metrics for a single newsletter content variant over time.

```javascript
api.getNewsletterContentMetrics(8, 3, { period: "days", steps: 7 });
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **contentId**: The content variant's numeric id (required)
- **options**: Object (optional) — `period`, `steps` (newsletter metrics are always aggregated across all channels)

### api.getNewsletterContentMetricsLinks(newsletterId, contentId, options)

Get link (click) metrics for a single newsletter content variant over time.

```javascript
api.getNewsletterContentMetricsLinks(8, 3, { period: "weeks", steps: 4, unique: true });
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **contentId**: The content variant's numeric id (required)
- **options**: Object (optional) — `period`, `steps`, `unique`

### api.getNewsletterMetrics(newsletterId, options)

Get delivery metrics for a newsletter over time.

```javascript
api.getNewsletterMetrics(8, { period: "days", steps: 30 });
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **options**: Object (optional) — `period`, `steps` (newsletter metrics are always aggregated across all channels)

### api.getNewsletterMetricsLinks(newsletterId, options)

Get link (click) metrics for a newsletter over time.

```javascript
api.getNewsletterMetricsLinks(8, { period: "days", steps: 30, unique: true });
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **options**: Object (optional) — `period`, `steps`, `unique`

### api.getNewsletterMessages(newsletterId, options)

Get the individual messages (deliveries) sent by a newsletter.

```javascript
api.getNewsletterMessages(8, { metric: "delivered", limit: 50 });
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **options**: Object (optional) — `start`, `limit`, `metric`, `type` ("email" / "webhook" / "twilio" / "push" / "in_app" / "inbox"), `start_ts`, `end_ts`, `get_tracked_responses`

### api.sendNewsletter(newsletterId, data)

Send a newsletter.

```javascript
api.sendNewsletter(8, { rate_limit_email_rate: 100, rate_limit_time_period: 60 });
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **data**: Optional send settings — `rate_limit_email_rate`, `rate_limit_time_period`, `rate_limit_spread`

### api.scheduleNewsletter(newsletterId, data)

Schedule a newsletter to send later. `scheduled_at` (a Unix timestamp) and `timezone` are both required.

```javascript
api.scheduleNewsletter(8, { scheduled_at: 1719792000, timezone: "America/New_York" });
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **data**: The schedule settings
  - _scheduled_at_: Unix timestamp (seconds) when the newsletter should send (required, must be in the future)
  - _timezone_: IANA timezone the scheduled time is expressed in (required)
  - Optional: `tz_match_enabled`, `rate_limit_email_rate`, `rate_limit_time_period`, `rate_limit_spread`

### api.activateNewsletter(newsletterId)

Activate a repeatable send so that you can trigger it. Create it with `trigger_mode: "api"` first; the API does not activate it when you create it. The request has no body. Returns `{ newsletter }`, with `trigger_activated_at` set to the activation time (Unix seconds).

```javascript
const { newsletter } = await api.createNewsletter({
  name: "Order shipped",
  trigger_mode: "api",
  recipients: { and: [{ or: [{ segment: { id: 7 } }] }] },
  type: "email",
  subject: "Your order is on its way",
  body: "<p>{{trigger.headline}}</p>",
  from_id: 2,
});
await api.activateNewsletter(newsletter.id);
await api.triggerNewsletter(newsletter.id, { headline: "Roadrunner spotted" });
```

The repeatable send needs a valid channel, at least one template, and a sender. Repeatable sends do not support test groups below 100 percent, an automatic winner, timezone match, send time optimization, test recipients, or daily rate limits; change those in the UI before you activate.

The API refuses with a `400` when the newsletter is already active, is canceled, was not created with `trigger_mode` `"api"`, or uses a setting repeatable sends do not support, a `402` when the workspace's Flex wallet cannot pay for the send, and a `404` when the newsletter does not exist.

#### Options

- **newsletterId**: The ID of the repeatable send (required)

### api.triggerNewsletter(newsletterId, data, recipients, options)

Trigger a repeatable send (an API-triggered newsletter) and optionally provide data to populate liquid placeholders in the message, as `{{trigger.<property>}}`. Returns `{ id }`, the trigger ID.

```javascript
api.triggerNewsletter(3, { headline: "Roadrunner spotted" }, { segment: { id: 7 } });
api.triggerNewsletter(3, undefined, { ids: ["id1", "id4"], id_ignore_missing: true });
api.triggerNewsletter(3); // the people who match the repeatable send's conditions
```

`recipients` works as in `triggerBroadcast`: one of `ids`, `emails`, `phones`, `per_user_data` or `data_file_url` with its `*_ignore_missing` / `*_add_duplicates` flags, or else conditions sent as `recipients`. Each person must already exist; the trigger cannot create people. Leave `recipients` out to send to the people who match the conditions of the repeatable send. The parameters are positional: to pass `recipients` without `data`, pass `undefined` for `data`.

Pass `options` to schedule the trigger, set when it expires, pace it, or narrow the audience with a `filter`:

```javascript
api.triggerNewsletter(
  3,
  undefined,
  { ids: ["id1", "id4"] },
  {
    scheduled_at: 1796128200, // Unix seconds; omit or 0 to send immediately
    expires_after: 3600,
    rate_limit: { rate: 1000, period: "hour" },
    filter: { device_attribute: { field: "id", operator: "exists" } },
  },
);
```

- `scheduled_at`: Unix timestamp in seconds. The API refuses one more than 5 minutes in the past. Lists and `data_file_url` set the audience when the API receives the request; a `recipients` filter sets it when the trigger sends.
- `expires_after`: seconds after the send starts that the trigger expires, up to 2592000 (30 days). Omit or `0` to use the expiry of the repeatable send; a paced trigger with no expiry anywhere expires after 30 days.
- `rate_limit`: `{ rate, period, spread }`, the most people who get the message per `period` (`"minute"`, `"hour"` or `"day"`). Omit it to use the rate limit of the repeatable send.
- `filter`: limits the audience to the people who also match it, checked when the trigger sends. Send it with `recipients`, a non-empty list or `data_file_url`.

The API refuses the trigger with a `400` when the newsletter is not an active repeatable send (a one-time send, for example) or is paused, a `404` when the newsletter does not exist, a `422` for a validation error, no audience and no conditions on the repeatable send, or a repeatable send that uses the Daily ramp rate limit, and a `429` past 1 trigger request every 10 seconds (across the workspace's repeatable sends and broadcasts) or 5 unfinished triggers for the repeatable send.

#### Options

- **newsletterId**: The ID of the repeatable send (required)
- **data**: Object (optional)
- **recipients**: Object (optional)
- **options**: Object (optional): `scheduled_at`, `expires_after`, `rate_limit`, `filter`

### api.cancelNewsletterTrigger(newsletterId, triggerId)

Cancel a trigger you sent to a repeatable send. A trigger that has not started never sends; one that is sending with a rate limit stops at its next batch. Cancelling a trigger that is already cancelled succeeds and returns the time of the first cancel. Returns `{ id, cancelled_at }` (Unix seconds).

```javascript
api.cancelNewsletterTrigger(3, 12);
```

The API responds `409` if the trigger already ended or expired, or is sending without a rate limit, and `404` if the trigger does not exist for this repeatable send.

#### Options

- **newsletterId**: The ID of the repeatable send you triggered (required)
- **triggerId**: The trigger ID returned by `triggerNewsletter` (required)

### api.createNewsletterLanguage(newsletterId, data)

Add a language (translation) to a newsletter. `language` is required, and the required content fields depend on the newsletter's channel (e.g. an email newsletter requires `subject` and `body`).

```javascript
api.createNewsletterLanguage(8, { language: "fr", subject: "Bonjour", body: "<p>Bonjour&nbsp;!</p>" });
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **data**: The translation content
  - _language_: The IETF language tag (required)
  - _subject_ / _body_: Required for email; other channels require their own fields (e.g. `body_json` for in-app/inbox, `body` for SMS/webhook)

### api.getNewsletterLanguage(newsletterId, language)

Get a single-language translation of a newsletter.

```javascript
api.getNewsletterLanguage(8, "en-US");
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **language**: The IETF language tag (required)

### api.updateNewsletterLanguage(newsletterId, language, data)

Update a single-language translation of a newsletter.

```javascript
api.updateNewsletterLanguage(8, "fr", { subject: "Salut" });
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **language**: The IETF language tag (required)
- **data**: The translation fields to update

### api.deleteNewsletterLanguage(newsletterId, language)

Delete a single-language translation of a newsletter.

```javascript
api.deleteNewsletterLanguage(8, "fr");
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **language**: The IETF language tag (required)

### api.getNewsletterTestGroups(newsletterId)

List a newsletter's A/B test groups.

```javascript
api.getNewsletterTestGroups(8);
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)

### api.createNewsletterTestGroup(newsletterId)

Create an A/B test group on a newsletter. The API takes no request body — a new empty test group is created.

```javascript
api.createNewsletterTestGroup(8);
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)

### api.createNewsletterTestGroupLanguage(newsletterId, testGroupId, data)

Add a language (translation) to a newsletter test group. Same content requirements as `createNewsletterLanguage` (`language` required, plus channel-specific fields such as `subject`/`body` for email).

```javascript
api.createNewsletterTestGroupLanguage(8, 2, { language: "fr", subject: "Bonjour", body: "<p>Bonjour&nbsp;!</p>" });
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **testGroupId**: The test group's id (required)
- **data**: The translation content (`language` required; channel-specific content fields required)

### api.getNewsletterTestGroupLanguage(newsletterId, testGroupId, language)

Get a single-language translation of a newsletter test group.

```javascript
api.getNewsletterTestGroupLanguage(8, 2, "en-US");
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **testGroupId**: The test group's id (required)
- **language**: The IETF language tag (required)

### api.updateNewsletterTestGroupLanguage(newsletterId, testGroupId, language, data)

Update a single-language translation of a newsletter test group.

```javascript
api.updateNewsletterTestGroupLanguage(8, 2, "fr", { subject: "Salut" });
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **testGroupId**: The test group's id (required)
- **language**: The IETF language tag (required)
- **data**: The translation fields to update

### api.deleteNewsletterTestGroupLanguage(newsletterId, testGroupId, language)

Delete a single-language translation of a newsletter test group.

```javascript
api.deleteNewsletterTestGroupLanguage(8, 2, "fr");
```

#### Options

- **newsletterId**: The newsletter's numeric id (required)
- **testGroupId**: The test group's id (required)
- **language**: The IETF language tag (required)

## Design Studio

Manage Design Studio folders and emails. Folders and emails are "nodes" identified by a UUID.

The list endpoints share a common set of filters, sorting, and page-based pagination (they do **not** use the cursor pagination of the other App API list endpoints):

- **parentFolderId**: Only list nodes directly within this folder (omit for the root)
- **directDescendantsOnly**: When `true`, return only direct children rather than the whole subtree
- **sortBy**: `"created"` / `"updated"` / `"name"` (default `"created"`)
- **sortOrder**: `"asc"` / `"desc"` (default `"asc"`)
- **createdBefore** / **createdAfter** / **updatedBefore** / **updatedAfter**: Unix timestamps (seconds)
- **page**: 1-based page number (default 1)
- **limit**: page size, 1–10000 (default 1000)

In folder and email bodies, `parent_folder_id` is tri-state: **omit** it to keep the current parent, pass `null` to move to the root, or pass a folder UUID to move it into that folder.

### api.listDesignStudioFolders(options)

List Design Studio folders.

```javascript
api.listDesignStudioFolders({ parentFolderId: "1f0…", directDescendantsOnly: true, limit: 50 });
```

#### Options

- **options**: Object (optional) — the shared list filters described above

### api.createDesignStudioFolder(folder)

Create a folder.

```javascript
api.createDesignStudioFolder({ name: "Campaigns", parent_folder_id: null });
```

#### Options

- **folder**: The folder definition
  - _name_: The folder's display name (required)
  - _parent_folder_id_: Parent folder UUID, or `null`/omit for the root

### api.getDesignStudioFolder(folderId)

Get a single folder.

```javascript
api.getDesignStudioFolder("1f0…");
```

#### Options

- **folderId**: The folder's UUID (required)

### api.updateDesignStudioFolder(folderId, updates)

Update a folder. At least one field must be provided. Returns no content on success.

```javascript
api.updateDesignStudioFolder("1f0…", { name: "Renamed", parent_folder_id: null });
```

#### Options

- **folderId**: The folder's UUID (required)
- **updates**: Object with any of `name`, `parent_folder_id`

### api.deleteDesignStudioFolder(folderId)

Delete a folder. Returns no content on success.

```javascript
api.deleteDesignStudioFolder("1f0…");
```

#### Options

- **folderId**: The folder's UUID (required)

### api.listDesignStudioEmails(options)

List Design Studio emails. In addition to the shared list filters, emails support three tri-state filters — each `"true"`, `"false"`, or `"any"` (no filter).

```javascript
api.listDesignStudioEmails({ isTemplate: "true", hasTranslations: "any", limit: 25 });
```

#### Options

- **options**: Object (optional) — the shared list filters, plus:
  - _isTemplate_: `"true"` / `"false"` / `"any"`
  - _hasTranslations_: `"true"` / `"false"` / `"any"`
  - _isLinked_: `"true"` / `"false"` / `"any"` (whether the email is linked to a message)

### api.createDesignStudioEmail(email)

Create an email.

```javascript
api.createDesignStudioEmail({
  name: "Welcome",
  is_template: false,
  content: { subject: "Welcome!", html: "<p>Hi {{customer.first_name}}</p>" },
  envelope: { recipient: "{{customer.email}}" },
});
```

#### Options

- **email**: The email definition
  - _name_: The email's display name (required)
  - _parent_folder_id_: Parent folder UUID, or `null`/omit for the root
  - _is_template_: Whether the email is a reusable template
  - _content_: `{ subject, preheader_text, html, amp, text }`
  - _envelope_: `{ from_id, reply_to_id, recipient, bcc, fake_bcc, cc, headers }`
  - _transformers_: Content transformers (e.g. `url_parameters`, `css_inliner`, `accessibility`)

### api.getDesignStudioEmail(emailId)

Get a single email.

```javascript
api.getDesignStudioEmail("2a1…");
```

#### Options

- **emailId**: The email's UUID (required)

### api.updateDesignStudioEmail(emailId, updates)

Update an email. At least one field must be provided. Returns no content on success.

```javascript
api.updateDesignStudioEmail("2a1…", { is_template: true, content: { subject: "Updated" } });
```

#### Options

- **emailId**: The email's UUID (required)
- **updates**: Object with any of `name`, `parent_folder_id`, `is_template`, `content`, `envelope`, `transformers`

### api.deleteDesignStudioEmail(emailId)

Delete an email. Returns no content on success.

```javascript
api.deleteDesignStudioEmail("2a1…");
```

#### Options

- **emailId**: The email's UUID (required)

### api.listDesignStudioEmailLanguages(emailId)

List the translations (languages) of an email.

```javascript
api.listDesignStudioEmailLanguages("2a1…");
```

#### Options

- **emailId**: The email's UUID (required)

### api.createDesignStudioEmailLanguage(emailId, translation)

Create a translation of an email. Content blocks you omit are inherited from the default-language email.

```javascript
api.createDesignStudioEmailLanguage("2a1…", {
  language: "fr",
  content: { subject: "Bonjour" },
});
```

#### Options

- **emailId**: The email's UUID (required)
- **translation**: The translation definition
  - _language_: IETF language tag (required)
  - _content_: `{ subject, preheader_text, html, amp, text }`
  - _envelope_: `{ from_id, reply_to_id, recipient, bcc, fake_bcc, cc, headers }`
  - _transformers_: Content transformers

### api.getDesignStudioEmailLanguage(emailId, language)

Get a single-language translation of an email.

```javascript
api.getDesignStudioEmailLanguage("2a1…", "fr");
```

#### Options

- **emailId**: The email's UUID (required)
- **language**: The IETF language tag (required)

### api.updateDesignStudioEmailLanguage(emailId, language, updates)

Update a translation. At least one field must be provided. The language itself is immutable. Returns no content on success.

```javascript
api.updateDesignStudioEmailLanguage("2a1…", "fr", { content: { subject: "Salut" } });
```

#### Options

- **emailId**: The email's UUID (required)
- **language**: The IETF language tag (required)
- **updates**: Object with any of `content`, `envelope`, `transformers`

### api.deleteDesignStudioEmailLanguage(emailId, language)

Delete a translation. Returns no content on success.

```javascript
api.deleteDesignStudioEmailLanguage("2a1…", "fr");
```

#### Options

- **emailId**: The email's UUID (required)
- **language**: The IETF language tag (required)

### api.listDesignStudioComponents(options)

List Design Studio components.

```javascript
api.listDesignStudioComponents({ tag: "header", limit: 25 });
```

#### Options

- **options**: Object (optional) — the shared list filters described above, plus:
  - _tag_: Only list components with this tag

### api.createDesignStudioComponent(component)

Create a component.

```javascript
api.createDesignStudioComponent({ name: "Header", tag: "header", content: "<div>…</div>" });
```

#### Options

- **component**: The component definition
  - _name_: The component's display name (required)
  - _tag_: The component's tag, unique per workspace (required)
  - _parent_folder_id_: Parent folder UUID, or `null`/omit for the root
  - _content_: The component's HTML content

### api.getDesignStudioComponent(componentId)

Get a single component.

```javascript
api.getDesignStudioComponent("3b2…");
```

#### Options

- **componentId**: The component's UUID (required)

### api.updateDesignStudioComponent(componentId, updates)

Update a component. At least one field must be provided. Returns no content on success.

```javascript
api.updateDesignStudioComponent("3b2…", { content: "<div>updated</div>" });
```

#### Options

- **componentId**: The component's UUID (required)
- **updates**: Object with any of `name`, `tag`, `parent_folder_id`, `content`

### api.deleteDesignStudioComponent(componentId)

Delete a component. Returns no content on success.

```javascript
api.deleteDesignStudioComponent("3b2…");
```

#### Options

- **componentId**: The component's UUID (required)

## Assets

Manage uploaded files (images, PDFs) and the folders that organize them. Asset and folder ids are **integers**.

The list endpoints share folder filtering and page-based pagination:

- **parentFolderId**: Only list items within this folder id (omit for all/root)
- **directDescendantsOnly**: When `true`, return only direct children rather than the whole subtree
- **page**: 1-based page number (default 1)
- **limit**: page size, 1–10000 (default 1000)

On file and folder updates, `parent_folder_id` is tri-state: **omit** to keep the current parent, pass `null` to move to the root, or pass a folder id to move it.

### api.listAssets(options)

List uploaded files.

```javascript
api.listAssets({ parentFolderId: 5, limit: 50 });
```

#### Options

- **options**: Object (optional) — `parentFolderId`, `directDescendantsOnly`, `page`, `limit`

### api.createAsset(file)

Upload a file (`multipart/form-data`). The API accepts images (`image/bmp`, `image/jpeg`, `image/jpg`, `image/png`, `image/gif`) and `application/pdf`, up to 2 MB (images max 4096px per side).

```javascript
const fs = require("fs");

api.createAsset({
  data: fs.readFileSync("logo.png"),
  filename: "logo.png",
  contentType: "image/png",
  parentFolderId: 5,
});
```

#### Options

- **file**: The upload definition
  - _data_: File contents — any `Buffer`/`Blob`-compatible value (required)
  - _filename_: Filename; also the default asset name and, when `contentType` is omitted, the source for the derived content type (required)
  - _contentType_: MIME type of the upload; when omitted the SDK derives it from the filename extension (`.bmp`, `.jpg`/`.jpeg`, `.png`, `.gif`, `.pdf`)
  - _name_: Asset name; defaults to `filename`
  - _parentFolderId_: Parent folder id; omit for the root

### api.getAsset(assetId)

Get a single file.

```javascript
api.getAsset(42);
```

#### Options

- **assetId**: The asset's numeric id (required)

### api.updateAsset(assetId, updates)

Rename and/or move a file. At least one field must be provided; the file bytes cannot be changed. Returns no content on success.

```javascript
api.updateAsset(42, { name: "renamed.png", parent_folder_id: null });
```

#### Options

- **assetId**: The asset's numeric id (required)
- **updates**: Object with any of `name`, `parent_folder_id`

### api.deleteAsset(assetId)

Delete a file. Returns no content on success.

```javascript
api.deleteAsset(42);
```

#### Options

- **assetId**: The asset's numeric id (required)

### api.listAssetFolders(options)

List asset folders.

```javascript
api.listAssetFolders({ parentFolderId: 5, limit: 50 });
```

#### Options

- **options**: Object (optional) — `parentFolderId`, `directDescendantsOnly`, `page`, `limit`

### api.createAssetFolder(folder)

Create an asset folder.

```javascript
api.createAssetFolder({ name: "Product images", parent_folder_id: 5 });
```

#### Options

- **folder**: The folder definition
  - _name_: The folder's display name (required)
  - _parent_folder_id_: Parent folder id; omit for the root

### api.getAssetFolder(folderId)

Get a single asset folder.

```javascript
api.getAssetFolder(5);
```

#### Options

- **folderId**: The folder's numeric id (required)

### api.updateAssetFolder(folderId, updates)

Rename and/or move a folder. At least one field must be provided. Returns no content on success.

```javascript
api.updateAssetFolder(5, { name: "Renamed", parent_folder_id: null });
```

#### Options

- **folderId**: The folder's numeric id (required)
- **updates**: Object with any of `name`, `parent_folder_id`

### api.deleteAssetFolder(folderId)

Delete an asset folder. The folder must be empty.

```javascript
api.deleteAssetFolder(5);
```

#### Options

- **folderId**: The folder's numeric id (required)

## Collections

Manage [data collections](https://customer.io/docs/journeys/collections/) — reusable datasets you can reference from messages. Collection ids are **integers**.

### api.listCollections()

List the collections in your workspace.

```javascript
api.listCollections();
```

### api.createCollection(collection)

Create a collection. Provide inline `data` **or** a source `url`, not both.

```javascript
api.createCollection({
  name: "Plans",
  data: [
    { tier: "free", price: 0 },
    { tier: "pro", price: 20 },
  ],
});
```

#### Options

- **collection**: The collection definition
  - _name_: The collection's name (required)
  - _data_: An array of row objects (mutually exclusive with `url`)
  - _url_: A source URL to import rows from — CSV/JSON/Google Sheet (mutually exclusive with `data`)
  - _key_field_: The field that holds each row's unique key, like `sku` (optional). Writes, syncs and reads by key need one.
  - _delete_field_: A field that marks a row for deletion, like `deleted` (optional). Rows that set it to `true` are left out, and in a write or a synced file they delete the row with their key. It can't be the same as `key_field`.

### api.getCollection(collectionId)

Get a single collection's metadata (`name`, `schema`, `rows`, `bytes`, timestamps). Use `getCollectionContent` for the rows themselves.

```javascript
api.getCollection(9);
```

#### Options

- **collectionId**: The collection's numeric id (required)

### api.updateCollection(collectionId, updates)

Update a collection. Any subset of fields may be provided; `data` and `url` are mutually exclusive.

```javascript
api.updateCollection(9, { name: "Renamed" });
api.updateCollection(9, { key_field: "sku", delete_field: "deleted" });
```

Send `key_field` or `delete_field` without `data` or `url` to change only those fields, and an empty string to remove one. When either changes, the API queues the change as a write and responds `202` with `{ collection, write }`; read the write with `getCollectionWrite`.

#### Options

- **collectionId**: The collection's numeric id (required)
- **updates**: Object with any of `name`, `data`, `url`, `key_field`, `delete_field`

### api.deleteCollection(collectionId)

Delete a collection. Returns no content on success. Fails if the collection is still referenced by a campaign.

```javascript
api.deleteCollection(9);
```

#### Options

- **collectionId**: The collection's numeric id (required)

### api.getCollectionContent(collectionId[, options])

Get a collection's content — its data rows. Pass `keys` to read specific rows by key (the collection needs a key field), or `limit` and `cursor` to read one page of rows. Both return `{ rows: [...], next_cursor }`; pass `next_cursor` as `cursor` to read the next page. It's absent on the last page and on reads by key.

```javascript
api.getCollectionContent(9, { limit: 500 });
api.getCollectionContent(9, { cursor: "MS40NTg3", limit: 500 });
api.getCollectionContent(9, { keys: ["A-100", "A-101"] });
```

Without `options`, the API returns the whole collection as newline-delimited JSON, which parses as JSON only when the collection holds at most one row. For a collection with more than one row, use [`getCollectionRows`](#apigetcollectionrowscollectionid-options), which takes the same options. The API responds `409` when the collection's rows were replaced since you read the `cursor`: start again without one.

#### Options

- **collectionId**: The collection's numeric id (required)
- **options**: Object (optional)
  - _keys_: An array of row keys. Rows come back in the order of your keys; keys that match no row are left out. When set, the API ignores `cursor` and `limit`. An empty array throws a `MissingParamError` instead of sending a request.
  - _limit_: Rows per page, 1–1000 (default 1000). A page holds up to 4 MB, so it can hold fewer rows.
  - _cursor_: The `next_cursor` from the previous page

### api.getCollectionRows(collectionId[, options])

Get a collection's rows as an array. Without `options`, it reads the whole collection one line at a time, so it works for any number of rows; an empty collection gives `[]`. The API responds `400` when the collection is too large to return whole: page through it instead.

```javascript
const rows = await api.getCollectionRows(9);

const page = await api.getCollectionRows(9, { limit: 500 });
const next = await api.getCollectionRows(9, { cursor: page.next_cursor, limit: 500 });

const some = await api.getCollectionRows(9, { keys: ["A-100", "A-101"] });
```

When you ask for a page, the array's `next_cursor` property holds the `cursor` for the next page. It's absent on the last page, on reads by key and on whole reads. Copying the rows into a new array or into JSON leaves it out.

#### Options

- **collectionId**: The collection's numeric id (required)
- **options**: Object (optional), the same as `getCollectionContent`'s
  - _keys_: An array of row keys. Rows come back in the order of your keys; keys that match no row are left out. When set, the API ignores `cursor` and `limit`. An empty array throws a `MissingParamError` instead of sending a request.
  - _limit_: Rows per page, 1–1000 (default 1000). A page holds up to 4 MB, so it can hold fewer rows.
  - _cursor_: The `next_cursor` from the previous page

### api.updateCollectionContent(collectionId, content)

Replace a collection's content with a new array of data rows.

```javascript
api.updateCollectionContent(9, [
  { tier: "free", price: 0 },
  { tier: "pro", price: 20 },
]);
```

#### Options

- **collectionId**: The collection's numeric id (required)
- **content**: An array of row objects (required)

### api.submitCollectionWrite(collectionId, write)

Add, update or delete rows by key, without replacing the whole collection. The collection needs a key field. A row whose key exists replaces it, a new key adds a row, and a row that sets the collection's `delete_field` to `true` deletes the row with its key. The API queues the write and responds `202` with its `id`; read the result with `getCollectionWrite`.

```javascript
api.submitCollectionWrite(9, {
  data: [
    { sku: "A-100", price: 21 },
    { sku: "A-101", deleted: true },
  ],
});
api.submitCollectionWrite(9, { source_id: "src_1", path: "daily/products.csv" });
```

#### Options

- **collectionId**: The collection's numeric id (required)
- **write**: One of (required)
  - _data_: An array of row objects
  - _url_: The `http` or `https` URL of a CSV or JSON file of rows
  - _source_id_ and _path_: A file in a collection source, its path relative to the source's prefix

### api.getCollectionWrite(collectionId, writeId)

Get the result of a write submitted to a collection: whether it is queued, applied, replaced or failed, and what failed. The API responds `404` when it has no write with this id for the collection.

```javascript
api.getCollectionWrite(9, "01JD8X4Q6R2W7N3K5M9P1T0VZC");
```

#### Options

- **collectionId**: The collection's numeric id (required)
- **writeId**: The write `id` returned when the write was submitted (required)

### api.setCollectionSync(collectionId, sync)

Sync a collection from a folder in a collection source: each new or changed file is loaded into the collection, its rows saved and deleted by key, so the collection needs a key field. A collection has one sync; send it again to change it. Changing only `poll_hours` keeps the sync's place, and a different source or `prefix` starts over from the first file.

```javascript
api.setCollectionSync(9, { source_id: "src_1", prefix: "daily/", poll_hours: 6 });
```

#### Options

- **collectionId**: The collection's numeric id (required)
- **sync**: Object
  - _source_id_: The source to read files from (required)
  - _prefix_: The folder to watch, relative to the source's prefix (optional; the whole source when left out)
  - _poll_hours_: How often the folder is checked, in hours, 1–24 (optional, default 1)

### api.getCollectionSync(collectionId)

Get a collection's sync: its source, prefix, schedule and `state` (`active`, or `failed` when the last check stopped at a file it couldn't load), the last file loaded and the last error. The API responds `404` when the collection has no sync.

```javascript
api.getCollectionSync(9);
```

#### Options

- **collectionId**: The collection's numeric id (required)

### api.getCollectionSyncRejects(collectionId[, options])

List the rows from a collection's synced files that couldn't be loaded, sorted by file and then by row. Returns `{ rejects: [...], next_cursor }`; pass `next_cursor` as `cursor` to read the next page. The API responds `404` when the collection has no sync.

```javascript
api.getCollectionSyncRejects(9, { limit: 100 });
```

#### Options

- **collectionId**: The collection's numeric id (required)
- **options**: Object (optional) — `cursor`, `limit` (1–1000, default 100)

### api.pollCollectionSync(collectionId)

Check a collection's sync folder for new or changed files now, instead of at the next scheduled check. The API responds `202` without waiting, and starts no check when one is already running; read the result with `getCollectionSync`.

```javascript
api.pollCollectionSync(9);
```

#### Options

- **collectionId**: The collection's numeric id (required)

### api.deleteCollectionSync(collectionId)

Stop a collection's sync and delete its rejected rows. Rows the sync already loaded stay in the collection. Returns no content on success.

```javascript
api.deleteCollectionSync(9);
```

#### Options

- **collectionId**: The collection's numeric id (required)

### api.listCollectionSources()

List the cloud storage buckets connected to your workspace as collection sources. A source's credentials are never returned.

```javascript
api.listCollectionSources();
```

### api.createCollectionSource(source)

Connect a bucket in Amazon S3, Google Cloud Storage or Azure Blob Storage as a collection source. The credentials need to list and read the bucket: the API lists it under `prefix` and reads the first file it finds before saving the source, and responds `422` when it can't. Credentials are never returned.

```javascript
api.createCollectionSource({
  name: "exports",
  provider: "s3",
  bucket: "acme-exports",
  prefix: "imports",
  region: "us-east-1",
  credentials: { access_key_id: "AKIA...", secret_access_key: "..." },
});
```

#### Options

- **source**: The source definition
  - _name_: A name for the source (required)
  - _provider_: `s3`, `gcs` or `azure` (required)
  - _bucket_: The bucket (required for `s3` and `gcs`; an `azure` source takes its container from `sas_url`)
  - _prefix_: A folder in the bucket to read files under (optional)
  - _region_: The bucket's AWS region (required for `s3`)
  - _credentials_: `access_key_id` and `secret_access_key` for `s3`, `service_account_key` (the key file's JSON, as a string) for `gcs`, or `sas_url` (a container SAS URL granting `sp=rl`) for `azure` (required)

### api.getCollectionSource(sourceId)

Get a collection source, without its credentials.

```javascript
api.getCollectionSource("src_1");
```

#### Options

- **sourceId**: The source's id (required)

### api.checkCollectionSource(sourceId)

Check that a source's credentials can still read its bucket, with the same check as when it was connected. Returns `{ readable: true }`, or the API responds `422`.

```javascript
api.checkCollectionSource("src_1");
```

#### Options

- **sourceId**: The source's id (required)

### api.deleteCollectionSource(sourceId)

Delete a collection source. Collections written from it keep their rows; a write queued before the delete fails, and a sync that reads from it stops with the state `failed`. Returns no content on success.

```javascript
api.deleteCollectionSource("src_1");
```

#### Options

- **sourceId**: The source's id (required)

## Deliverability

### ESP suppressions

Manage the email-provider suppression lists. `suppressionType` is one of `"blocks"`, `"bounces"`, `"spam_reports"`, or `"invalid_emails"` for `getSuppressions`. `createSuppression`, `deleteSuppression` and `getDomainSuppressions` take only `"bounces"` or `"spam_reports"`; the API answers `400` for `"blocks"` and `"invalid_emails"` there.

### api.searchSuppression(email)

Search every suppression category for an email address.

```javascript
api.searchSuppression("person@example.com");
```

#### Options

- **email**: The email address to search for (required)

### api.getSuppressions(suppressionType, options)

List suppressions in a category (offset-based pagination).

```javascript
api.getSuppressions("bounces", { limit: 50, offset: 0 });
```

#### Options

- **suppressionType**: One of `"blocks"` / `"bounces"` / `"spam_reports"` / `"invalid_emails"` (required)
- **options**: Object (optional) — `limit` (1–1000, default 100), `offset` (default 0), `email`, `domain`

### api.getDomainSuppressions(domainName, suppressionType, options)

List suppressions in a category for a single sending domain (cursor-based pagination — preferred for large volumes).

```javascript
api.getDomainSuppressions("mail.example.com", "bounces", { limit: 100, start: cursor });
```

#### Options

- **domainName**: The sending domain (required)
- **suppressionType**: `"bounces"` or `"spam_reports"` (required); the API answers `400` for `"blocks"` and `"invalid_emails"` here
- **options**: Object (optional) — `limit` (1–1000, default 100), `email`, `start` (pagination cursor from a previous page's `next`)

### api.createSuppression(suppressionType, email)

Add an email address to a suppression category.

```javascript
api.createSuppression("bounces", "person@example.com");
```

#### Options

- **suppressionType**: `"bounces"` or `"spam_reports"` (required); the API answers `400` for `"blocks"` and `"invalid_emails"`
- **email**: The email address to suppress (required)

### api.deleteSuppression(suppressionType, email)

Remove an email address from a suppression category. Returns no content on success.

```javascript
api.deleteSuppression("bounces", "person@example.com");
```

#### Options

- **suppressionType**: `"bounces"` or `"spam_reports"` (required); the API answers `400` for `"blocks"` and `"invalid_emails"`
- **email**: The email address to unsuppress (required)

### Reporting webhooks

Manage [reporting webhooks](https://customer.io/docs/journeys/webhooks/) that POST message events to your endpoint. Webhook ids are **integers**.

### api.listReportingWebhooks()

List the reporting webhooks in your workspace.

```javascript
api.listReportingWebhooks();
```

### api.createReportingWebhook(webhook)

Create a reporting webhook.

```javascript
api.createReportingWebhook({
  endpoint: "https://example.com/cio-events",
  events: ["sent", "delivered", "opened", "clicked", "bounced"],
  name: "Production events",
  with_content: false,
});
```

#### Options

- **webhook**: The webhook definition
  - _endpoint_: The destination URL that events are POSTed to (required)
  - _events_: The event types to send (e.g. `drafted`, `sent`, `delivered`, `opened`, `clicked`, `bounced`, `converted`)
  - _name_: Display name, ≤190 characters
  - _full_resolution_: Send an event for every occurrence rather than de-duplicating
  - _with_content_: Include message content in the payloads
  - _disabled_: Create the webhook in a disabled state

### api.getReportingWebhook(webhookId)

Get a single reporting webhook.

```javascript
api.getReportingWebhook(4);
```

#### Options

- **webhookId**: The webhook's numeric id (required)

### api.updateReportingWebhook(webhookId, updates)

Update a reporting webhook. Any subset of fields may be provided.

```javascript
api.updateReportingWebhook(4, { disabled: true });
```

#### Options

- **webhookId**: The webhook's numeric id (required)
- **updates**: Object with any of `endpoint`, `events`, `name`, `full_resolution`, `with_content`, `disabled`

### api.deleteReportingWebhook(webhookId)

Delete a reporting webhook. Returns no content on success.

```javascript
api.deleteReportingWebhook(4);
```

#### Options

- **webhookId**: The webhook's numeric id (required)

## Content & sender utilities

### Snippets

Manage [snippets](https://customer.io/docs/journeys/snippets/) — reusable content blocks referenced from messages. Snippets are identified by `name`.

### api.getSnippets()

List the snippets in your workspace.

```javascript
api.getSnippets();
```

### api.createSnippet(snippet)

Create a snippet.

```javascript
api.createSnippet({ name: "footer", value: "<p>© 2026 Example</p>" });
```

#### Options

- **snippet**: The snippet definition
  - _name_: The snippet's unique name/key (required)
  - _value_: The snippet's value; may contain Liquid (required)

### api.updateSnippet(snippet)

Create or update a snippet (upsert by name).

```javascript
api.updateSnippet({ name: "footer", value: "<p>© 2027 Example</p>" });
```

#### Options

- **snippet**: The snippet definition — `name` and `value` (both required)

### api.deleteSnippet(name)

Delete a snippet by name. Returns no content on success. Fails if the snippet is still in use.

```javascript
api.deleteSnippet("footer");
```

#### Options

- **name**: The snippet's name (required)

### Sender identities

### api.getSenderIdentities(options)

List the sender identities in your workspace.

```javascript
api.getSenderIdentities({ limit: 50, sort: "asc" });
```

#### Options

- **options**: Object (optional) — `start`, `limit`, `sort` ("asc" / "desc"), `hidden` (`true` for only hidden senders, `false` for only visible ones, omit for all)

### api.getSenderIdentity(senderId)

Get a single sender identity.

```javascript
api.getSenderIdentity(12);
```

#### Options

- **senderId**: The sender identity's numeric id (required)

### api.getSenderIdentityUsedBy(senderId)

List the campaign and newsletter messages that use a sender identity. Returns `{ campaigns, sent_newsletters, draft_newsletters }`:

- `campaigns`: one id per campaign message that uses the sender. These identify messages, not campaigns: they are not campaign ids, and not the action ids [`getCampaignActions`](#apigetcampaignactionscampaignid-options) returns.
- `sent_newsletters`: the content ids (a newsletter's `content_ids`) of sent newsletters' variants that used the sender.
- `draft_newsletters`: the content ids of draft newsletters' variants that use it.

A list is `null` when nothing of that kind uses the sender. The API responds `404` both for a sender that doesn't exist and for one that no campaign or newsletter message uses.

```javascript
api.getSenderIdentityUsedBy(12);
```

#### Options

- **senderId**: The sender identity's numeric id (required)

### Messages

Look up sent messages (deliveries) across your workspace. For a single person's messages, use [`getCustomerMessages`](#apigetcustomermessagescustomerid-options).

### api.getMessages(options)

List sent messages.

```javascript
api.getMessages({ metric: "delivered", type: "email", limit: 50 });
```

#### Options

- **options**: Object (optional)
  - _start_: Pagination cursor from a previous page's `next`
  - _limit_: Maximum number of results
  - _drafts_: Return only drafts (`true`) or exclude them (default)
  - _metric_: Filter to a delivery metric (e.g. `delivered`, `opened`, `bounced`)
  - _type_: Scope to a channel ("email" / "webhook" / "twilio" / "whatsapp" / "slack" / "push" / "web_push" / "in_app" / "live_notification"). The same values filter campaign and broadcast metrics and message lists; a filter only narrows what the API returns and sends nothing
  - _campaign_id_ / _action_id_ / _newsletter_id_ / _transactional_id_ / _trigger_id_ / _template_id_ / _content_id_: Scope to a single resource
  - _start_ts_ / _end_ts_: Unix timestamp bounds (seconds)
  - _associations_: Include related campaigns/actions/newsletters/contents
  - _get_tracked_responses_: Include tracked responses on each delivery

### api.getMessage(messageId, options)

Get a single sent message.

```javascript
api.getMessage("RPCImftJDcAAAAd...", { archived_message: true });
```

#### Options

- **messageId**: The delivery id (`CIO-Delivery-ID`) (required)
- **options**: Object (optional) — `archived_message`, `associations`, `get_tracked_responses`

### api.getArchivedMessage(messageId)

Get the archived content of a single sent message.

```javascript
api.getArchivedMessage("RPCImftJDcAAAAd...");
```

#### Options

- **messageId**: The delivery id (`CIO-Delivery-ID`) (required)

## Imports, data index & workspace info

### api.createImport(importData)

Start a [CSV import](https://customer.io/docs/api/app/#operation/createImports). The CSV is loaded from a hosted URL you provide as `data_file_url`.

```javascript
api.createImport({
  data_file_url: "https://example.com/people.csv",
  type: "people",
  identifier: "email",
  name: "Q3 signups",
});
```

Import push tokens for people who already exist with a device import:

```javascript
api.createImport({
  data_file_url: "https://example.com/devices.csv",
  type: "device",
  identifier: "id",
  name: "Push tokens from our old provider",
});
```

The device file needs a person column (`id` or `email`, matching `identifier`), a `token` column and a `platform` column (`ios` or `android`). A `last_used` column in unix seconds is optional. Any other column becomes a device attribute.

A device import only adds devices to people who already exist. Rows for unknown people, and tokens repeated for another person, are skipped and the rest import. `api.getImport(id)` returns `error_export_id` when rows were skipped or failed. Pass it to `api.downloadExport(error_export_id)` to get a short-lived link to a CSV with those rows and the reasons. `error_export_id` can be set even when the import succeeds.

```javascript
const { import: deviceImport } = await api.getImport(15);

if (deviceImport.error_export_id) {
  const { url } = await api.downloadExport(deviceImport.error_export_id);
}
```

The import also has `error_download_url`. It is the App API route that `api.downloadExport` calls, so it needs your App API key and opening it directly returns a 401.

Import geofences into a geofence set that already exists in your workspace with a geoset import:

```javascript
api.createImport({
  data_file_url: "https://example.com/fences.geojson",
  type: "geoset",
  geoset_id: "12",
  geoset_mode: "merge",
  name: "Store fences",
});
```

The file can be CSV, GeoJSON or GeoJSONL. Customer.io doesn't check the set when it accepts your request, so a request with an ID that doesn't match a set still succeeds, and the import fails afterward. Look up the import with `api.getImport(id)` to confirm that it succeeded.

#### Options

- **importData**: The import definition
  - _data_file_url_: URL of the CSV file to import (required); for `"geoset"`, a CSV, GeoJSON or GeoJSONL file of geofences
  - _type_: `"people"` / `"event"` / `"object"` / `"relationship"` / `"device"` / `"geoset"` (required)
  - _identifier_: Which column keys the rows — `"id"`/`"email"` for people, events & devices; `"id"`/`"email"`/`"cio_id"` for relationships (required by the API for every type except `"object"` and `"geoset"`; the API refuses it for `"geoset"`)
  - _object_type_id_: Required when `type` is `"object"`
  - _name_: Display name (required; the method throws a `MissingParamError` before sending when it is missing or an empty string)
  - _description_: Description of the import
  - _people_to_process_ / _data_to_process_: `"all"` / `"only_existing"` / `"only_new"` (mutually exclusive; the API refuses both for device and `"geoset"` imports)
  - _geoset_id_: The ID of the geofence set to import geofences into (required when `type` is `"geoset"`)
  - _geoset_mode_: `"merge"` (default) adds new geofences and updates existing ones; `"replace"` replaces all the geofences already in the set with the ones you import. In both modes, a geofence whose `external_id` matches an existing geofence updates it in every set it belongs to

### api.getImport(importId)

Get the status of an import.

```javascript
api.getImport(15);
```

#### Options

- **importId**: The import's numeric id (required)

### api.batchUpdateAttributes(attributes)

Batch-update attribute metadata (descriptions, etc.) — up to 100 at a time.

```javascript
api.batchUpdateAttributes([{ name: "plan", description: "Subscription plan" }]);
```

#### Options

- **attributes**: A non-empty array of attribute updates (max 100). Each requires a `name`; may also include `description`, `object_type_id`, `is_relationship`, `event_name`, `privacy_level`

### api.batchUpdateEvents(events)

Batch-update event metadata — up to 100 at a time.

```javascript
api.batchUpdateEvents([{ name: "purchase", description: "Completed a purchase" }]);
```

#### Options

- **events**: A non-empty array of event updates (max 100). Each requires a `name`; may also include `description`

### api.listWorkspaces()

List the workspaces (environments) in your account, with usage counts.

```javascript
api.listWorkspaces();
```

### api.getIpAddresses()

List the Customer.io egress IP addresses (for allowlisting).

```javascript
api.getIpAddresses();
```

## Audit logs

Read what changed in your workspace and account. Entries include the IP address of each change and the email address of each team member named, and results cover the audit log history your plan includes. Each list returns `{ data, users, service_accounts, pagination }`: pass `pagination.next_cursor` as `cursor` to get the next page. It is `0` on the last page, which can still hold entries.

### api.listAuditLogs(options)

List the audit log of the workspace your key belongs to, newest first. On large workspaces, filter by `object_type` and page with `cursor` rather than raising `limit`.

```javascript
const { data, pagination } = await api.listAuditLogs({ object_type: "Segment", limit: 50 });
const next = await api.listAuditLogs({ object_type: "Segment", limit: 50, cursor: pagination.next_cursor });
```

To poll for new entries, use `sort_order: "asc"` and pass the `id` of the last entry you received as `cursor`.

#### Options

- **options**: Object (optional)
  - _limit_: Number of entries, up to 100 (default 20)
  - _sort_order_: `"desc"` (default) or `"asc"`
  - _cursor_: An entry `id`; returns entries after it (`asc`) or before it (`desc`)
  - _user_id_ / _service_account_id_: Only actions taken by this team member or service account
  - _ip_addr_: Only entries from IP addresses that start with this value
  - _start_time_ / _end_time_: RFC 3339 time bounds, like `"2026-11-01T00:00:00Z"`
  - _object_type_: Only one kind of object, as named in each entry's `object_type` (e.g. `"Segment"`)
  - _object_id_: Only one object (requires `object_type`)
  - _action_: `"created"` / `"updated"` / `"deleted"` (requires `object_type` or `object_id`)
  - _attribute_name_: Only entries where this field changed (requires `object_type` or `object_id`)
  - _campaign_id_: Only the actions in one automation (requires `object_type: "CampaignAction"`)
  - _campaign_type_: `"triggered_broadcast"` or `"exclude_triggered_broadcast"` (requires `object_type: "Campaign"`)

### api.getAuditLog(auditLogId)

Get one workspace audit log entry. For an update, it includes the fields that changed in `changed_from` and `changed_to`.

```javascript
api.getAuditLog(1234);
```

#### Options

- **auditLogId**: The entry's `id` (required)

### api.listAccountAuditLogs(options)

List the account-wide audit log: sign-ins and failed sign-ins, team members, roles, API keys and SSO settings. This needs an [audit log key](https://docs.customer.io/accounts/audit-logs/#get-audit-logs-through-the-api), and works only while the team member who created it is an account admin. Other App API keys get a `403`.

```javascript
const auditApi = new APIClient(auditLogKey, { region: RegionUS });
auditApi.listAccountAuditLogs({ object_type: "FailedLogin" });
```

#### Options

- **options**: Object (optional) — the same as `listAuditLogs` without `campaign_id` and `campaign_type`

### api.getAccountAuditLog(auditLogId)

Get one account audit log entry. Needs an audit log key, like `listAccountAuditLogs`.

```javascript
auditApi.getAccountAuditLog(1234);
```

#### Options

- **auditLogId**: The entry's `id` (required)

## Live notifications

Start, update and end iOS Live Activities and Android live notifications, and check their status. `startLiveNotification` returns the `instance_id` the other calls take. Send the complete `content_state` on every call: partial updates aren't supported.

### api.startLiveNotification(request)

Start an activity for a person. On iOS this is a push-to-start (iOS 17.2 or later), so the device needs a push-to-start token for the `notification_type`, and the request needs a `push_payload.alert` with a title and body. On Android the SDK renders an FCM data message.

```javascript
const { instance_id } = await api.startLiveNotification({
  identifiers: { id: "user_123" },
  notification_type: "io.customer.livenotifications.segments",
  attributes: { header: "Order 1001" },
  content_state: { status: "Packed", segmentsTotal: 4, segmentsComplete: 1 },
  platform: "ios",
  push_payload: { alert: { title: "Order 1001", body: "Your order is packed" } },
});
```

#### Options

- **request**: Object (required)
  - _identifiers_: Exactly one of `{ id }`, `{ email }`, `{ phone }` or `{ cio_id }` for a person who already exists (required). `cio_id` is the unique identifier Customer.io sets for the profile, like `03000001`, without the `cio_` prefix that other endpoints use (a prefixed value answers `400`). `{ internal }` is the older name for `cio_id` and still works
  - _notification_type_: The reverse-DNS activity type your app registered with the SDK (required)
  - _attributes_: Static fields used to create the activity, at least one (required)
  - _content_state_: The initial dynamic content, at least one field (required)
  - _device_id_: The device token of the device to start it on
  - _platform_: `"ios"` or `"android"`
  - _app_identifier_: The bundle ID or package name of the app to start it on, when your workspace has more than one app
  - _push_payload_: `{ alert: { title, body, sound } }`, required for iOS
  - _deep_link_: A link to open when the person taps the activity
  - _expiration_: Unix timestamp (seconds), at most 8 hours from now, for when Customer.io marks the activity `expired` and stops sending updates or ends for it. It doesn't change or remove anything on the phone (use `stale_date` for that). Omit it, or send `0` or a past time, to expire the activity 8 hours after it starts
  - _stale_date_: Unix timestamp (seconds) for when the content goes out of date on an iPhone; iOS tells your app's widget, which chooses what to show. It must be in the future and at most 8 hours away; set it at least a few minutes ahead, because an iPhone doesn't show an activity that arrives already out of date. Android ignores it. A negative value, one more than 8 hours ahead or one that isn't in the future answers `400`

### api.updateLiveNotification(request)

Push a new content state to a running activity. Without a `push_payload`, the update is silent. An update without `stale_date` clears the earlier one, so if you use it, send it with every update.

```javascript
api.updateLiveNotification({
  instance_id,
  content_state: { status: "Out for delivery", segmentsTotal: 4, segmentsComplete: 3 },
  stale_date: Math.floor(Date.now() / 1000) + 60 * 60,
});
```

#### Options

- **request**: Object (required)
  - _instance_id_: The activity's instance ID (required)
  - _content_state_: The complete new content state (required)
  - _attributes_: Static fields, for renderers that need them alongside the content state
  - _push_payload_: `{ alert: { title, body, sound } }`; an alert needs both `title` and `body`
  - _deep_link_: A link to open when the person taps the activity
  - _stale_date_: Unix timestamp (seconds) for when the new content goes out of date on an iPhone, at most 8 hours from now; a past time means it's out of date as soon as it arrives. Android ignores it. A negative value or one more than 8 hours ahead answers `400`

### api.endLiveNotification(request)

End a running activity, optionally with a final content state to show. On iPhone, the final content can stay on the Lock Screen for up to 4 hours; set `dismissal_date` to choose when iOS removes it.

```javascript
api.endLiveNotification({
  instance_id,
  content_state: { status: "Delivered", segmentsTotal: 4, segmentsComplete: 4 },
  dismissal_date: Math.floor(Date.now() / 1000) + 15 * 60,
});
```

#### Options

- **request**: Object (required)
  - _instance_id_: The activity's instance ID (required)
  - _content_state_: The final content state; defaults to the last one you sent
  - _attributes_, _push_payload_, _deep_link_: As for `updateLiveNotification`
  - _dismissal_date_: Unix timestamp (seconds) for when iOS removes the ended activity from the Lock Screen, at most 4 hours from now; `0` or a past time removes it right away. Omit it to let iOS decide (up to 4 hours). Android ignores it. A negative value or one more than 4 hours ahead answers `400`

### api.getLiveNotification(instanceId)

Get an activity's `state` (`active`, `ended`, `expired` or `failed`), its `started_at`, `ended_at` and `expires_at` timestamps, and its `last_delivery`. A recently started activity can answer `404` until it's processed.

```javascript
const { state, last_delivery } = await api.getLiveNotification(instance_id);
```

#### Options

- **instanceId**: The activity's instance ID (required)
