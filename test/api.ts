import type { TestFn } from 'ava';
import avaTest from 'ava';
import type { SinonStub } from 'sinon';
import sinon from 'sinon';
import type {
  DeliveryExportRequestOptions,
  ImportInput,
  MessageDeliveriesExportOptions,
  NewsletterRateLimit,
  NewsletterTriggerOptions,
} from '../lib/api';
import {
  APIClient,
  DeliveryExportMetric,
  SendEmailRequest,
  SendPushRequest,
  SendSMSRequest,
  SendWhatsAppRequest,
  SendInboxMessageRequest,
  SendInAppRequest,
} from '../lib/api';
import { RegionUS, RegionEU } from '../lib/regions';
import { MissingParamError } from '../lib/utils';
import type { BroadcastTriggerFilter, Filter, ObjectFilter } from '../lib/types';
import { IdentifierType, FilterOperator } from '../lib/types';

type TestContext = { client: APIClient };

const test = avaTest as TestFn<TestContext>;

test.beforeEach((t) => {
  t.context.client = new APIClient('appKey');
});

test('constructor sets necessary variables', (t) => {
  t.is(t.context.client.appKey, 'appKey');
  t.truthy(t.context.client.request);
  t.is(t.context.client.apiRoot, RegionUS.apiUrl);
});

test('constructor sets correct URL for different regions', (t) => {
  [RegionUS, RegionEU].forEach((region) => {
    let client = new APIClient('appKey', { region });

    t.is(client.appKey, 'appKey');
    t.truthy(client.request);
    t.is(client.apiRoot, region.apiUrl);
  });
});

test('constructor sets correct URL for a custom URL', (t) => {
  let client = new APIClient('appKey', { url: 'https://example.com' });

  t.is(client.appKey, 'appKey');
  t.truthy(client.request);
  t.is(client.apiRoot, 'https://example.com');
});

test('passing in an invalid region throws an error', (t) => {
  t.throws(
    () => {
      new APIClient('appKey', { region: 'au' } as any);
    },
    {
      message: 'region must be one of Regions.US or Regions.EU',
    },
  );
});

test('sendEmail: passing in a plain object throws an error', (t) => {
  sinon.stub(t.context.client.request, 'post');

  let req = { identifiers: { id: '2' }, transactional_message_id: 1 };

  t.throws(() => t.context.client.sendEmail(req as any), {
    message: /"request" must be an instance of SendEmailRequest/,
  });
  t.falsy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/email`));
});

test('#sendEmail: with template: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendEmailRequest({ to: 'test@example.com', identifiers: { id: '2' }, transactional_message_id: 1 });
  t.context.client.sendEmail(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/email`, req.message));
  t.falsy(req.message.from);
  t.falsy(req.message.subject);
  t.falsy(req.message.body);
  t.is(req.message.transactional_message_id, 1);
});

test('#sendEmail: without template: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendEmailRequest({
    to: 'test@example.com',
    identifiers: { id: '2' },
    from: 'admin@example.com',
    subject: 'This is a test',
    body: 'Hi there!',
  });
  t.context.client.sendEmail(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/email`, req.message));
  t.is(req.message.from, 'admin@example.com');
  t.is(req.message.subject, 'This is a test');
  t.is(req.message.body, 'Hi there!');
  t.falsy(req.message.transactional_message_id);
});

test('#sendEmail: override from: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendEmailRequest({
    to: 'test@example.com',
    identifiers: { id: '2' },
    transactional_message_id: 1,
    from: 'admin@example.com',
  });
  t.context.client.sendEmail(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/email`, req.message));
  t.is(req.message.from, 'admin@example.com');
  t.falsy(req.message.subject);
  t.falsy(req.message.body);
  t.is(req.message.transactional_message_id, 1);
});

test('#sendEmail: override subject: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendEmailRequest({
    to: 'test@example.com',
    identifiers: { id: '2' },
    transactional_message_id: 1,
    subject: 'This is a test',
  });
  t.context.client.sendEmail(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/email`, req.message));
  t.falsy(req.message.from);
  t.is(req.message.subject, 'This is a test');
  t.falsy(req.message.body);
  t.is(req.message.transactional_message_id, 1);
});

test('#sendEmail: override body: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendEmailRequest({
    to: 'test@example.com',
    identifiers: { id: '2' },
    transactional_message_id: 1,
    body: 'Hi there!',
  });
  t.context.client.sendEmail(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/email`, req.message));
  t.falsy(req.message.from);
  t.falsy(req.message.subject);
  t.is(req.message.body, 'Hi there!');
  t.is(req.message.transactional_message_id, 1);
});

test('#sendEmail: no identifiers: key absent from the body', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendEmailRequest({ to: 'test@example.com', transactional_message_id: 1 });
  t.context.client.sendEmail(req);
  const [uri, body] = (t.context.client.request.post as SinonStub).lastCall.args;
  t.is(uri, `${RegionUS.apiUrl}/send/email`);
  t.false('identifiers' in body);
  t.false('identifiers' in JSON.parse(JSON.stringify(body)));
  t.is(body.to, 'test@example.com');
  t.is(body.transactional_message_id, 1);
});

test('#sendEmail: no identifiers without a template: key absent from the body', (t) => {
  let req = new SendEmailRequest({
    to: 'test@example.com',
    from: 'admin@example.com',
    subject: 'This is a test',
    body: 'Hi there!',
  });
  t.false('identifiers' in req.message);
});

test('#sendEmail: identifiers given: body unchanged', (t) => {
  let req = new SendEmailRequest({
    to: 'test@example.com',
    identifiers: { email: 'test@example.com' },
    transactional_message_id: 1,
    message_data: { a: 1 },
  });
  t.is(
    JSON.stringify(req.message),
    '{"to":"test@example.com","identifiers":{"email":"test@example.com"},"headers":{},"message_data":{"a":1},"transactional_message_id":1}',
  );
});

test('sendPush: passing in a plain object throws an error', (t) => {
  sinon.stub(t.context.client.request, 'post');

  let req = { identifiers: { id: '2' }, transactional_message_id: 1 };

  t.throws(() => t.context.client.sendPush(req as any), {
    message: /"request" must be an instance of SendPushRequest/,
  });
  t.falsy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/push`));
});

test('#sendPush: with custom payload: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendPushRequest({
    identifiers: { id: '2' },
    transactional_message_id: 1,
    custom_payload: { ios: { foo: 'bar' }, android: { foo: 'bar' } },
  });
  t.context.client.sendPush(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/push`, req.message));
  t.is(req.message.transactional_message_id, 1);
  t.deepEqual(req.message.custom_payload, { ios: { foo: 'bar' }, android: { foo: 'bar' } });
});

test('#sendPush: without custom payload: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendPushRequest({
    identifiers: { id: '2' },
    transactional_message_id: 1,
    title: 'This is a test',
    message: 'Hi there!',
    message_data: { foo: 'bar' },
  });

  t.context.client.sendPush(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/push`, req.message));
  t.is(req.message.transactional_message_id, 1);
  t.is(req.message.title, 'This is a test');
  t.is(req.message.message, 'Hi there!');
  t.deepEqual(req.message.message_data, { foo: 'bar' });
  t.falsy(req.message.custom_payload);
});

test('#sendPush: maps device to custom_device', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendPushRequest({
    identifiers: { id: '2' },
    transactional_message_id: 1,
    device: { token: 'abc123' },
  });

  t.context.client.sendPush(req);
  t.deepEqual(req.message.custom_device, { token: 'abc123' });
});

test('#getCustomersByEmail: searching for a customer email (default)', (t) => {
  sinon.stub(t.context.client.request, 'get');

  const email = 'hello@world.com';
  t.context.client.getCustomersByEmail(email);
  t.truthy(
    (t.context.client.request.get as SinonStub).calledWith(
      `${RegionUS.apiUrl}/customers?email=${encodeURIComponent(email)}`,
    ),
  );
});

test('#getCustomersByEmail: encodes reserved characters in email', (t) => {
  sinon.stub(t.context.client.request, 'get');

  const email = 'user+tag&filter=1@example.com';
  t.context.client.getCustomersByEmail(email);
  t.truthy(
    (t.context.client.request.get as SinonStub).calledWith(
      `${RegionUS.apiUrl}/customers?email=${encodeURIComponent(email)}`,
    ),
  );
});

test('#getCustomersByEmail: encodes hash and question mark in email', (t) => {
  sinon.stub(t.context.client.request, 'get');

  const email = 'user#name?q=1@example.com';
  t.context.client.getCustomersByEmail(email);
  t.truthy(
    (t.context.client.request.get as SinonStub).calledWith(
      `${RegionUS.apiUrl}/customers?email=${encodeURIComponent(email)}`,
    ),
  );
});

test('#getCustomersByEmail: should throw error when email is empty', (t) => {
  const email = '';
  t.throws(() => t.context.client.getCustomersByEmail(email));
});

test('#getCustomersByEmail: should throw error when email is null', (t) => {
  const email: unknown = null;
  t.throws(() => t.context.client.getCustomersByEmail(email as string));
});

test('#getCustomersByEmail: should throw error when email is undefined', (t) => {
  const email: unknown = undefined;
  t.throws(() => t.context.client.getCustomersByEmail(email as string));
});

test('#getCustomersByEmail: should throw error when email is not a string object', (t) => {
  const email: unknown = { object: 'test' };
  t.throws(() => t.context.client.getCustomersByEmail(email as string));
});

test('#sendEmail: message does not include attachments key when none are added', (t) => {
  let req = new SendEmailRequest({ to: 'test@example.com', identifiers: { id: '2' }, transactional_message_id: 1 });
  t.false('attachments' in req.message);
});

test('#sendEmail: adding attachments with encoding (default)', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendEmailRequest({ to: 'test@example.com', identifiers: { id: '2' }, transactional_message_id: 1 });

  req.attach('test', 'hello world');
  t.is(req.message.attachments!.test, Buffer.from('hello world').toString('base64'));
});

test('#sendEmail: adding attachments without encoding', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendEmailRequest({ to: 'test@example.com', identifiers: { id: '2' }, transactional_message_id: 1 });

  req.attach('file', 'test content', { encode: false });
  t.truthy(req.message.attachments!.file, 'test content');
});

test('#sendEmail: adding attachments twice throws an error', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendEmailRequest({ to: 'test@example.com', identifiers: { id: '2' }, transactional_message_id: 1 });

  req.attach('test', 'test content');
  t.throws(() => req.attach('test', 'test content 2'), { message: /attachment test already exists/ });
  t.is(req.message.attachments!.test, Buffer.from('test content').toString('base64'));
});

test('#sendEmail: error', async (t) => {
  sinon.stub(t.context.client.request, 'post').rejects({ message: 'sample error', statusCode: 400 });

  let req = new SendEmailRequest({ to: 'test@example.com', identifiers: { id: '2' }, transactional_message_id: 1 });
  t.context.client.sendEmail(req).catch((err) => {
    t.is(err.message, 'sample error');
    t.is(err.statusCode, 400);
  });

  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/email`, req.message));
});

test('#triggerBroadcast works', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.context.client.triggerBroadcast(1, { type: 'data' }, { type: 'recipients' });
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/campaigns/1/triggers`, {
      data: { type: 'data' },
      recipients: { type: 'recipients' },
    }),
  );
});

test('#triggerBroadcast works with emails', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.context.client.triggerBroadcast(
    1,
    { type: 'data' },
    {
      emails: ['test@email.com'],
      email_ignore_missing: true,
      email_add_duplicates: true,
    },
  );
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/campaigns/1/triggers`, {
      data: { type: 'data' },
      emails: ['test@email.com'],
      email_ignore_missing: true,
      email_add_duplicates: true,
    }),
  );
});

test('#triggerBroadcast works with ids', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.context.client.triggerBroadcast(1, { type: 'data' }, { ids: [1], id_ignore_missing: true });
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/campaigns/1/triggers`, {
      data: { type: 'data' },
      ids: [1],
      id_ignore_missing: true,
    }),
  );
});

test('#triggerBroadcast works with per_user_data', (t) => {
  sinon.stub(t.context.client.request, 'post');
  const per_user_data = [{ id: 1, data: { very: 'important' } }];
  t.context.client.triggerBroadcast(1, { type: 'data' }, { per_user_data, id_ignore_missing: true });
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/campaigns/1/triggers`, {
      data: { type: 'data' },
      per_user_data,
      id_ignore_missing: true,
    }),
  );
});

test('#triggerBroadcast works with data_file_url', (t) => {
  sinon.stub(t.context.client.request, 'post');
  const data_file_url = 'https://my.s3.bucket.com';
  t.context.client.triggerBroadcast(1, { type: 'data' }, { data_file_url, id_ignore_missing: true });
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/campaigns/1/triggers`, {
      data: { type: 'data' },
      data_file_url,
      id_ignore_missing: true,
    }),
  );
});

test('#triggerBroadcast discards extraneous fields', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.context.client.triggerBroadcast(
    1,
    { type: 'data' },
    {
      ids: [1],
      id_ignore_missing: true,
      emails: ['test@email.com'],
      exampleField: true,
    },
  );
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/campaigns/1/triggers`, {
      data: { type: 'data' },
      ids: [1],
      id_ignore_missing: true,
    }),
  );
});

test('#triggerBroadcast works with broadcastId only', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.context.client.triggerBroadcast(1);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/campaigns/1/triggers`, {}));
});

test('#triggerBroadcast works with data and no recipients', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.context.client.triggerBroadcast(1, { type: 'data' });
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/campaigns/1/triggers`, {
      data: { type: 'data' },
    }),
  );
});

test('#triggerBroadcast works with recipients and no data', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.context.client.triggerBroadcast(1, undefined, { emails: ['test@email.com'], email_ignore_missing: true });
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/campaigns/1/triggers`, {
      emails: ['test@email.com'],
      email_ignore_missing: true,
    }),
  );
});

test('#triggerBroadcast omits empty data and recipients objects', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.context.client.triggerBroadcast(1, {}, {});
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/campaigns/1/triggers`, {}));
});

test('#triggerBroadcast sends each trigger option at the top level', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const url = `${RegionUS.apiUrl}/campaigns/1/triggers`;
  t.context.client.triggerBroadcast(1, undefined, undefined, { scheduled_at: 1796128200 });
  t.deepEqual(post.lastCall.args, [url, { scheduled_at: 1796128200 }]);
  t.context.client.triggerBroadcast(1, undefined, undefined, { expires_after: 3600 });
  t.deepEqual(post.lastCall.args, [url, { expires_after: 3600 }]);
  t.context.client.triggerBroadcast(1, undefined, undefined, { rate_limit: { rate: 1000, period: 'hour' } });
  t.deepEqual(post.lastCall.args, [url, { rate_limit: { rate: 1000, period: 'hour' } }]);
  t.context.client.triggerBroadcast(1, undefined, undefined, {
    scheduled_at: 0,
    expires_after: 0,
    rate_limit: { rate: 50, period: 'minute', spread: false },
  });
  t.deepEqual(post.lastCall.args, [
    url,
    { scheduled_at: 0, expires_after: 0, rate_limit: { rate: 50, period: 'minute', spread: false } },
  ]);
});

test('#triggerBroadcast sends the same payload without trigger options', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const calls: [Record<string, unknown> | undefined, Record<string, unknown> | undefined][] = [
    [undefined, undefined],
    [{ type: 'data' }, undefined],
    [{ type: 'data' }, { segment: { id: 7 } }],
    [{ type: 'data' }, { ids: [1], id_ignore_missing: true }],
    [undefined, { emails: ['test@email.com'], email_ignore_missing: true }],
  ];
  calls.forEach(([data, recipients]) => {
    t.context.client.triggerBroadcast(1, data, recipients);
    const before = JSON.stringify(post.lastCall.args);
    t.context.client.triggerBroadcast(1, data, recipients, undefined);
    t.is(JSON.stringify(post.lastCall.args), before);
    t.context.client.triggerBroadcast(1, data, recipients, {});
    t.is(JSON.stringify(post.lastCall.args), before);
    t.context.client.triggerBroadcast(1, data, recipients, { scheduled_at: undefined, rate_limit: undefined });
    t.is(JSON.stringify(post.lastCall.args), before);
  });
});

test('#triggerBroadcast combines trigger options with each recipient form', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const url = `${RegionUS.apiUrl}/campaigns/1/triggers`;
  const options = {
    scheduled_at: 1796128200,
    expires_after: 3600,
    rate_limit: { rate: 1000, period: 'hour' as const },
  };
  const per_user_data = [{ id: 1, data: { very: 'important' } }];
  const data_file_url = 'https://my.s3.bucket.com';
  const cases: [Record<string, unknown>, Record<string, unknown>][] = [
    [{ segment: { id: 7 } }, { recipients: { segment: { id: 7 } } }],
    [
      { ids: [1], id_ignore_missing: true, exampleField: true },
      { ids: [1], id_ignore_missing: true },
    ],
    [
      { emails: ['test@email.com'], email_ignore_missing: true, email_add_duplicates: true },
      { emails: ['test@email.com'], email_ignore_missing: true, email_add_duplicates: true },
    ],
    [
      { per_user_data, id_ignore_missing: true },
      { per_user_data, id_ignore_missing: true },
    ],
    [
      { data_file_url, email_ignore_missing: true },
      { data_file_url, email_ignore_missing: true },
    ],
  ];
  cases.forEach(([recipients, sent]) => {
    t.context.client.triggerBroadcast(1, { type: 'data' }, recipients, options);
    t.deepEqual(post.lastCall.args, [url, { data: { type: 'data' }, ...sent, ...options }]);
  });
  t.context.client.triggerBroadcast(1, { type: 'data' }, undefined, options);
  t.deepEqual(post.lastCall.args, [url, { data: { type: 'data' }, ...options }]);
});

test('#triggerBroadcast sends a trigger filter at the top level', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const url = `${RegionUS.apiUrl}/campaigns/1/triggers`;
  const hasDevice: BroadcastTriggerFilter = { device_attribute: { field: 'id', operator: FilterOperator.Exists } };
  t.context.client.triggerBroadcast(1, undefined, { ids: [1, 2] }, { filter: hasDevice });
  t.deepEqual(post.lastCall.args, [url, { ids: [1, 2], filter: hasDevice }]);

  const nested: BroadcastTriggerFilter = {
    and: [
      { attribute: { field: 'plan', operator: FilterOperator.Eq, value: 'premium' } },
      {
        or: [
          { device_attribute: { field: 'platform', operator: FilterOperator.Eq, value: 'ios' } },
          { device_attribute: { field: 'id', operator: FilterOperator.Exists, inverse: true } },
        ],
      },
      { not: { segment: { id: 3 } } },
    ],
  };
  const options = { scheduled_at: 1796128200, filter: nested };
  t.context.client.triggerBroadcast(1, { type: 'data' }, { segment: { id: 7 } }, options);
  t.deepEqual(post.lastCall.args, [url, { data: { type: 'data' }, recipients: { segment: { id: 7 } }, ...options }]);
  t.context.client.triggerBroadcast(1, undefined, { emails: ['test@email.com'], email_ignore_missing: true }, options);
  t.deepEqual(post.lastCall.args, [url, { emails: ['test@email.com'], email_ignore_missing: true, ...options }]);
});

test('#triggerBroadcast sends the same bytes without a trigger filter', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const per_user_data = [{ id: 1, data: { very: 'important' } }];
  const calls: [Record<string, unknown> | undefined, Record<string, unknown> | undefined, string][] = [
    [undefined, undefined, '{}'],
    [{ type: 'data' }, { segment: { id: 7 } }, '{"data":{"type":"data"},"recipients":{"segment":{"id":7}}}'],
    [
      { type: 'data' },
      { ids: [1], id_ignore_missing: true },
      '{"data":{"type":"data"},"ids":[1],"id_ignore_missing":true}',
    ],
    [undefined, { per_user_data }, '{"per_user_data":[{"id":1,"data":{"very":"important"}}]}'],
    [undefined, { data_file_url: 'https://my.s3.bucket.com' }, '{"data_file_url":"https://my.s3.bucket.com"}'],
  ];
  calls.forEach(([data, recipients, body]) => {
    t.context.client.triggerBroadcast(1, data, recipients);
    t.is(JSON.stringify(post.lastCall.args[1]), body);
    t.context.client.triggerBroadcast(1, data, recipients, { filter: undefined });
    t.is(JSON.stringify(post.lastCall.args[1]), body);
  });
});

test('#triggerBroadcast sends phones at the top level', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const url = `${RegionUS.apiUrl}/campaigns/1/triggers`;
  const phones = ['+12065550101', '+14155550102'];
  t.context.client.triggerBroadcast(1, undefined, { phones });
  t.deepEqual(post.lastCall.args, [url, { phones }]);
  t.context.client.triggerBroadcast(1, { type: 'data' }, { phones, phone_ignore_missing: true });
  t.deepEqual(post.lastCall.args, [url, { data: { type: 'data' }, phones, phone_ignore_missing: true }]);
  t.context.client.triggerBroadcast(1, undefined, { phones, phone_add_duplicates: true });
  t.deepEqual(post.lastCall.args, [url, { phones, phone_add_duplicates: true }]);
  t.context.client.triggerBroadcast(
    1,
    undefined,
    { phones, phone_ignore_missing: true, phone_add_duplicates: true, segment: { id: 7 }, id_ignore_missing: true },
    { scheduled_at: 1796128200 },
  );
  t.deepEqual(post.lastCall.args, [
    url,
    { phones, phone_ignore_missing: true, phone_add_duplicates: true, scheduled_at: 1796128200 },
  ]);
  t.context.client.triggerBroadcast(1, undefined, {
    phones,
    phone_ignore_missing: false,
    phone_add_duplicates: undefined,
  });
  t.deepEqual(post.lastCall.args, [url, { phones }]);
});

test('#triggerBroadcast sends the phone flags with per_user_data and data_file_url', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const url = `${RegionUS.apiUrl}/campaigns/1/triggers`;
  const per_user_data = [{ phone: '+12065550101', data: { very: 'important' } }];
  const data_file_url = 'https://my.s3.bucket.com';
  const flags = { phone_ignore_missing: true, phone_add_duplicates: true };
  t.context.client.triggerBroadcast(1, undefined, { per_user_data, id_ignore_missing: true, ...flags });
  t.deepEqual(post.lastCall.args, [url, { per_user_data, id_ignore_missing: true, ...flags }]);
  t.context.client.triggerBroadcast(1, undefined, { data_file_url, phone_ignore_missing: true });
  t.deepEqual(post.lastCall.args, [url, { data_file_url, phone_ignore_missing: true }]);
});

test('#triggerBroadcast sends the same bytes for the other recipient forms', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const per_user_data = [{ id: 1, data: { very: 'important' } }];
  const phoneFlags = { phone_ignore_missing: true, phone_add_duplicates: true };
  const calls: [Record<string, unknown> | undefined, string][] = [
    [{ segment: { id: 7 } }, '{"data":{"type":"data"},"recipients":{"segment":{"id":7}}}'],
    [
      { segment: { id: 7 }, ...phoneFlags },
      '{"data":{"type":"data"},"recipients":{"segment":{"id":7},"phone_ignore_missing":true,"phone_add_duplicates":true}}',
    ],
    [
      { ids: [1], id_ignore_missing: true, ...phoneFlags },
      '{"data":{"type":"data"},"ids":[1],"id_ignore_missing":true}',
    ],
    [
      { emails: ['test@email.com'], email_add_duplicates: true, ...phoneFlags },
      '{"data":{"type":"data"},"emails":["test@email.com"],"email_add_duplicates":true}',
    ],
    [{ ids: [1], phones: ['+12065550101'] }, '{"data":{"type":"data"},"ids":[1]}'],
    [
      { per_user_data, id_ignore_missing: true, email_ignore_missing: true },
      '{"data":{"type":"data"},"per_user_data":[{"id":1,"data":{"very":"important"}}],"id_ignore_missing":true,"email_ignore_missing":true}',
    ],
    [
      { data_file_url: 'https://my.s3.bucket.com', email_add_duplicates: true },
      '{"data":{"type":"data"},"data_file_url":"https://my.s3.bucket.com","email_add_duplicates":true}',
    ],
    [undefined, '{"data":{"type":"data"}}'],
  ];
  calls.forEach(([recipients, body]) => {
    t.context.client.triggerBroadcast(1, { type: 'data' }, recipients);
    t.is(JSON.stringify(post.lastCall.args[1]), body);
  });
});

test('#listExports: success', (t) => {
  sinon.stub(t.context.client.request, 'get');
  t.context.client.listExports();
  t.truthy((t.context.client.request.get as SinonStub).calledWith(`${RegionUS.apiUrl}/exports`));
});

test('#getExport: success', (t) => {
  sinon.stub(t.context.client.request, 'get');
  t.context.client.getExport(1);
  t.truthy((t.context.client.request.get as SinonStub).calledWith(`${RegionUS.apiUrl}/exports/1`));
});

test('#getExport: fails without id', (t) => {
  sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getExport(''), {
    message: 'id is required',
  });
  t.falsy((t.context.client.request.get as SinonStub).calledWith(`${RegionUS.apiUrl}/exports/1`));
});

test('#downloadExport: success', (t) => {
  sinon.stub(t.context.client.request, 'get');
  t.context.client.downloadExport(1);
  t.truthy((t.context.client.request.get as SinonStub).calledWith(`${RegionUS.apiUrl}/exports/1/download`));
});

test('#downloadExport: fails without id', (t) => {
  sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.downloadExport(''), {
    message: 'id is required',
  });
  t.falsy((t.context.client.request.get as SinonStub).calledWith(`${RegionUS.apiUrl}/exports/1/download`));
});

test('#createCustomersExport: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  const filters: Filter = {
    and: [
      {
        segment: {
          id: 1,
        },
      },
    ],
  };
  t.context.client.createCustomersExport(filters);
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/exports/customers`, {
      filters,
    }),
  );
});

test('#createCustomersExport: fails without filters', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.createCustomersExport as any)(), {
    message: 'filters is required',
  });
  t.falsy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/exports/customers`));
});

test('#createCustomersExport: sends attributes when provided', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const filters: Filter = { and: [{ segment: { id: 1 } }] };
  t.context.client.createCustomersExport(filters, ['email', 'plan']);
  t.true(post.calledWith(`${RegionUS.apiUrl}/exports/customers`, { filters, attributes: ['email', 'plan'] }));
});

test('#createDeliveriesExport: sends template_id', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.createDeliveriesExport(1, { template_id: 5, metric: DeliveryExportMetric.Sent });
  t.true(
    post.calledWith(`${RegionUS.apiUrl}/exports/deliveries`, { newsletter_id: 1, template_id: 5, metric: 'sent' }),
  );
});

test('#createDeliveriesExport: success with options', (t) => {
  sinon.stub(t.context.client.request, 'post');
  const options: DeliveryExportRequestOptions = {
    metric: DeliveryExportMetric.Attempted,
    start: new Date().getTime(),
    end: new Date().getTime(),
    attributes: ['attr1'],
    drafts: false,
  };
  t.context.client.createDeliveriesExport(1, options);
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/exports/deliveries`, {
      newsletter_id: 1,
      ...options,
    }),
  );
});

test('#createDeliveriesExport: success without options', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.context.client.createDeliveriesExport(1);
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/exports/deliveries`, {
      newsletter_id: 1,
    }),
  );
});

test('#createDeliveriesExport: fails without id', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.createDeliveriesExport as any)(), {
    message: 'newsletterId is required',
  });
  t.falsy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/exports/deliveries`));
});

test('#createMessageDeliveriesExport: sends campaign_id', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.createMessageDeliveriesExport({ campaign_id: 46 });
  t.true(post.calledWith(`${RegionUS.apiUrl}/exports/deliveries`, { campaign_id: 46 }));
});

test('#createMessageDeliveriesExport: sends action_id', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.createMessageDeliveriesExport({ action_id: 77 });
  t.true(post.calledWith(`${RegionUS.apiUrl}/exports/deliveries`, { action_id: 77 }));
});

test('#createMessageDeliveriesExport: sends transactional_message_id with options', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const options: MessageDeliveriesExportOptions = {
    start: 1666950084,
    end: 1666960084,
    attributes: ['attr1'],
    metric: DeliveryExportMetric.Delivered,
    drafts: false,
  };
  t.context.client.createMessageDeliveriesExport({ transactional_message_id: 22 }, options);
  t.true(
    post.calledWith(`${RegionUS.apiUrl}/exports/deliveries`, {
      ...options,
      transactional_message_id: 22,
    }),
  );
  t.false('newsletter_id' in post.firstCall.args[1]!);
});

test('#createMessageDeliveriesExport: fails without scope', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.createMessageDeliveriesExport as any)(), {
    message: 'scope is required',
  });
  t.false(post.called);
});

test('#createMessageDeliveriesExport: fails with an empty scope id', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.createMessageDeliveriesExport({} as any), {
    message: 'scope is required',
  });
  t.throws(() => t.context.client.createMessageDeliveriesExport({ campaign_id: NaN }), {
    message: 'scope is required',
  });
  t.false(post.called);
});

test('#createMessageDeliveriesExport: fails with more than one scope id', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.createMessageDeliveriesExport({ campaign_id: 46, action_id: 77 } as any), {
    message: 'scope must set only one of campaign_id, action_id or transactional_message_id',
  });
  t.false(post.called);
});

test('#getAttributes: fails without id', (t) => {
  sinon.stub(t.context.client.request, 'get');
  t.throws(() => (t.context.client.getAttributes as any)(), {
    message: 'id is required',
  });
  t.falsy(
    (t.context.client.request.get as SinonStub).calledWith(`${RegionUS.apiUrl}/customers/1/attributes?id_type=id`),
  );
});

test('#getAttributes: fails if id_type is not id, cio_id nor email', (t) => {
  sinon.stub(t.context.client.request, 'get');
  t.throws(() => (t.context.client.getAttributes as any)(1, 'first_name'), {
    message: 'idType must be one of "id", "cio_id", "email", or "phone"',
  });
  t.falsy(
    (t.context.client.request.get as SinonStub).calledWith(`${RegionUS.apiUrl}/customers/1/attributes?id_type=id`),
  );
});

test('#getAttributes: fails if id_type is null', (t) => {
  sinon.stub(t.context.client.request, 'get');
  t.throws(() => (t.context.client.getAttributes as any)(1, null), {
    message: 'idType must be one of "id", "cio_id", "email", or "phone"',
  });
  t.falsy(
    (t.context.client.request.get as SinonStub).calledWith(`${RegionUS.apiUrl}/customers/1/attributes?id_type=id`),
  );
});

test('#getAttributes: success with default type id', (t) => {
  sinon.stub(t.context.client.request, 'get');
  t.context.client.getAttributes('1');
  t.truthy(
    (t.context.client.request.get as SinonStub).calledWith(`${RegionUS.apiUrl}/customers/1/attributes?id_type=id`),
  );
});

test('#getAttributes: success with type id', (t) => {
  sinon.stub(t.context.client.request, 'get');
  t.context.client.getAttributes('1', IdentifierType.Id);
  t.truthy(
    (t.context.client.request.get as SinonStub).calledWith(`${RegionUS.apiUrl}/customers/1/attributes?id_type=id`),
  );
});

test('#getAttributes: success with type cio id', (t) => {
  sinon.stub(t.context.client.request, 'get');
  t.context.client.getAttributes('1', IdentifierType.CioId);
  t.truthy(
    (t.context.client.request.get as SinonStub).calledWith(`${RegionUS.apiUrl}/customers/1/attributes?id_type=cio_id`),
  );
});

test('#getAttributes: success with type email', (t) => {
  sinon.stub(t.context.client.request, 'get');
  t.context.client.getAttributes('test@email.com', IdentifierType.Email);
  t.truthy(
    (t.context.client.request.get as SinonStub).calledWith(
      `${RegionUS.apiUrl}/customers/${encodeURIComponent('test@email.com')}/attributes?id_type=email`,
    ),
  );
});

test('sendSMS: passing in a plain object throws an error', (t) => {
  sinon.stub(t.context.client.request, 'post');

  let req = { identifiers: { id: '2' }, transactional_message_id: 1 };

  t.throws(() => t.context.client.sendSMS(req as any), {
    message: /"request" must be an instance of SendSMSRequest/,
  });
  t.falsy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/sms`));
});

test('#sendSMS: with template: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendSMSRequest({
    to: '+1234567890',
    identifiers: { id: '2' },
    transactional_message_id: 1,
  });
  t.context.client.sendSMS(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/sms`, req.message));
  t.is(req.message.transactional_message_id, 1);
  t.is(req.message.to, '+1234567890');
});

test('#sendSMS: with optional parameters: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendSMSRequest({
    to: '+1234567890',
    identifiers: { id: '2' },
    transactional_message_id: 1,
    message_data: { key: 'value' },
    disable_message_retention: true,
    send_to_unsubscribed: true,
    queue_draft: true,
    send_at: 1234567890,
    language: 'en',
  });
  t.context.client.sendSMS(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/sms`, req.message));
  t.is(req.message.transactional_message_id, 1);
  t.is(req.message.to, '+1234567890');
  t.deepEqual(req.message.message_data, { key: 'value' });
  t.true(req.message.disable_message_retention);
  t.true(req.message.send_to_unsubscribed);
  t.true(req.message.queue_draft);
  t.is(req.message.send_at, 1234567890);
  t.is(req.message.language, 'en');
});

test('#sendSMS: error', async (t) => {
  sinon.stub(t.context.client.request, 'post').rejects({ message: 'sample error', statusCode: 400 });

  let req = new SendSMSRequest({
    to: '+1234567890',
    identifiers: { id: '2' },
    transactional_message_id: 1,
  });
  t.context.client.sendSMS(req).catch((err) => {
    t.is(err.message, 'sample error');
    t.is(err.statusCode, 400);
  });

  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/sms`, req.message));
});

test('sendWhatsApp: passing in a plain object throws an error', (t) => {
  sinon.stub(t.context.client.request, 'post');

  let req = { identifiers: { id: '2' }, transactional_message_id: 1 };

  t.throws(() => t.context.client.sendWhatsApp(req as any), {
    message: /"request" must be an instance of SendWhatsAppRequest/,
  });
  t.falsy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/whatsapp`));
});

test('#sendWhatsApp: with template: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendWhatsAppRequest({
    to: '+1234567890',
    identifiers: { id: '2' },
    transactional_message_id: 1,
  });
  t.context.client.sendWhatsApp(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/whatsapp`, req.message));
  t.is(req.message.transactional_message_id, 1);
  t.is(req.message.to, '+1234567890');
});

test('#sendWhatsApp: with optional parameters: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendWhatsAppRequest({
    to: '+1234567890',
    identifiers: { id: '2' },
    transactional_message_id: 1,
    message_data: { key: 'value' },
    tracked: true,
    disable_message_retention: true,
    send_to_unsubscribed: true,
    queue_draft: true,
    send_at: 1234567890,
    language: 'en',
  });
  t.context.client.sendWhatsApp(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/whatsapp`, req.message));
  t.is(req.message.transactional_message_id, 1);
  t.is(req.message.to, '+1234567890');
  t.deepEqual(req.message.message_data, { key: 'value' });
  t.true(req.message.tracked);
  t.true(req.message.disable_message_retention);
  t.true(req.message.send_to_unsubscribed);
  t.true(req.message.queue_draft);
  t.is(req.message.send_at, 1234567890);
  t.is(req.message.language, 'en');
});

test('#sendWhatsApp: error', async (t) => {
  sinon.stub(t.context.client.request, 'post').rejects({ message: 'sample error', statusCode: 400 });

  let req = new SendWhatsAppRequest({
    to: '+1234567890',
    identifiers: { id: '2' },
    transactional_message_id: 1,
  });
  t.context.client.sendWhatsApp(req).catch((err) => {
    t.is(err.message, 'sample error');
    t.is(err.statusCode, 400);
  });

  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/whatsapp`, req.message));
});

test('sendInboxMessage: passing in a plain object throws an error', (t) => {
  sinon.stub(t.context.client.request, 'post');

  let req = { identifiers: { id: '2' }, transactional_message_id: 1 };

  t.throws(() => t.context.client.sendInboxMessage(req as any), {
    message: /"request" must be an instance of SendInboxMessageRequest/,
  });
  t.falsy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/inbox_message`));
});

test('#sendInboxMessage: with template: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendInboxMessageRequest({
    identifiers: { id: '2' },
    transactional_message_id: 1,
  });
  t.context.client.sendInboxMessage(req);
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/inbox_message`, req.message),
  );
  t.is(req.message.transactional_message_id, 1);
  t.deepEqual(req.message.identifiers, { id: '2' });
});

test('#sendInboxMessage: with optional parameters: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendInboxMessageRequest({
    identifiers: { id: '2' },
    transactional_message_id: 1,
    message_data: { key: 'value' },
    disable_message_retention: true,
    queue_draft: true,
    send_at: 1234567890,
    language: 'en',
  });
  t.context.client.sendInboxMessage(req);
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/inbox_message`, req.message),
  );
  t.is(req.message.transactional_message_id, 1);
  t.deepEqual(req.message.identifiers, { id: '2' });
  t.deepEqual(req.message.message_data, { key: 'value' });
  t.true(req.message.disable_message_retention);
  t.true(req.message.queue_draft);
  t.is(req.message.send_at, 1234567890);
  t.is(req.message.language, 'en');
});

test('#sendInboxMessage: with email identifier: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendInboxMessageRequest({
    identifiers: { email: 'test@example.com' },
    transactional_message_id: 1,
  });
  t.context.client.sendInboxMessage(req);
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/inbox_message`, req.message),
  );
  t.is(req.message.transactional_message_id, 1);
  t.deepEqual(req.message.identifiers, { email: 'test@example.com' });
});

test('#sendInboxMessage: error', async (t) => {
  sinon.stub(t.context.client.request, 'post').rejects({ message: 'sample error', statusCode: 400 });

  let req = new SendInboxMessageRequest({
    identifiers: { id: '2' },
    transactional_message_id: 1,
  });
  t.context.client.sendInboxMessage(req).catch((err) => {
    t.is(err.message, 'sample error');
    t.is(err.statusCode, 400);
  });

  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/inbox_message`, req.message),
  );
});

test('sendInApp: passing in a plain object throws an error', (t) => {
  sinon.stub(t.context.client.request, 'post');

  let req = { identifiers: { id: '2' }, transactional_message_id: 1 };

  t.throws(() => t.context.client.sendInApp(req as any), {
    message: /"request" must be an instance of SendInAppRequest/,
  });
  t.falsy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/in_app`));
});

test('#sendInApp: with template: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendInAppRequest({
    identifiers: { id: '2' },
    transactional_message_id: 1,
  });
  t.context.client.sendInApp(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/in_app`, req.message));
  t.is(req.message.transactional_message_id, 1);
  t.deepEqual(req.message.identifiers, { id: '2' });
});

test('#sendInApp: with optional parameters: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendInAppRequest({
    identifiers: { id: '2' },
    transactional_message_id: 1,
    message_data: { key: 'value' },
    disable_message_retention: true,
    queue_draft: true,
    send_at: 1234567890,
    language: 'en',
  });
  t.context.client.sendInApp(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/in_app`, req.message));
  t.is(req.message.transactional_message_id, 1);
  t.deepEqual(req.message.identifiers, { id: '2' });
  t.deepEqual(req.message.message_data, { key: 'value' });
  t.true(req.message.disable_message_retention);
  t.true(req.message.queue_draft);
  t.is(req.message.send_at, 1234567890);
  t.is(req.message.language, 'en');
});

test('#sendInApp: with email identifier: success', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendInAppRequest({
    identifiers: { email: 'test@example.com' },
    transactional_message_id: 1,
  });
  t.context.client.sendInApp(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/in_app`, req.message));
  t.is(req.message.transactional_message_id, 1);
  t.deepEqual(req.message.identifiers, { email: 'test@example.com' });
});

test('#sendInApp: error', async (t) => {
  sinon.stub(t.context.client.request, 'post').rejects({ message: 'sample error', statusCode: 400 });

  let req = new SendInAppRequest({
    identifiers: { id: '2' },
    transactional_message_id: 1,
  });
  t.context.client.sendInApp(req).catch((err) => {
    t.is(err.message, 'sample error');
    t.is(err.statusCode, 400);
  });

  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/in_app`, req.message));
});

const ID_INPUTS: [string | number, string][] = [
  [1, '1'],
  ['2 ', encodeURIComponent('2 ')],
  ['3/', encodeURIComponent('3/')],
  ['%&*/test.#@!~', encodeURIComponent('%&*/test.#@!~')],
];

ID_INPUTS.forEach(([input, expected]) => {
  test(`#triggerBroadcast: encodes broadcastId ${input}`, (t) => {
    sinon.stub(t.context.client.request, 'post');
    t.context.client.triggerBroadcast(input, { type: 'data' }, { type: 'recipients' });
    t.truthy(
      (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/campaigns/${expected}/triggers`, {
        data: { type: 'data' },
        recipients: { type: 'recipients' },
      }),
    );
  });

  test(`#getExport: encodes id ${input}`, (t) => {
    sinon.stub(t.context.client.request, 'get');
    t.context.client.getExport(input);
    t.truthy((t.context.client.request.get as SinonStub).calledWith(`${RegionUS.apiUrl}/exports/${expected}`));
  });

  test(`#downloadExport: encodes id ${input}`, (t) => {
    sinon.stub(t.context.client.request, 'get');
    t.context.client.downloadExport(input);
    t.truthy((t.context.client.request.get as SinonStub).calledWith(`${RegionUS.apiUrl}/exports/${expected}/download`));
  });

  test(`#getAttributes: encodes id ${input}`, (t) => {
    sinon.stub(t.context.client.request, 'get');
    t.context.client.getAttributes(input as string);
    t.truthy(
      (t.context.client.request.get as SinonStub).calledWith(
        `${RegionUS.apiUrl}/customers/${expected}/attributes?id_type=id`,
      ),
    );
  });
});

test('#sendEmail: forwards a cio_id identifier and auto_create', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendEmailRequest({
    to: 'test@example.com',
    identifiers: { cio_id: 'a1b2' },
    transactional_message_id: 'welcome',
    auto_create: true,
  });
  t.context.client.sendEmail(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/email`, req.message));
  t.deepEqual(req.message.identifiers, { cio_id: 'a1b2' });
  t.true(req.message.auto_create);
});

test('#sendPush: forwards a cio_id identifier and auto_create', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendPushRequest({
    identifiers: { cio_id: 'a1b2' },
    transactional_message_id: 'welcome',
    auto_create: true,
  });
  t.context.client.sendPush(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/push`, req.message));
  t.deepEqual(req.message.identifiers, { cio_id: 'a1b2' });
  t.true(req.message.auto_create);
});

test('#sendSMS: forwards from, tracked, auto_create and a cio_id identifier', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendSMSRequest({
    to: '+1234567890',
    identifiers: { cio_id: 'a1b2' },
    transactional_message_id: 'verify',
    from: '+15551234567',
    tracked: false,
    auto_create: true,
  });
  t.context.client.sendSMS(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/sms`, req.message));
  t.deepEqual(req.message.identifiers, { cio_id: 'a1b2' });
  t.is(req.message.from, '+15551234567');
  t.false(req.message.tracked);
  t.true(req.message.auto_create);
});

test('#sendInboxMessage: forwards to, auto_create and a cio_id identifier', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendInboxMessageRequest({
    identifiers: { cio_id: 'a1b2' },
    transactional_message_id: 'order_shipped',
    to: 'user_123',
    auto_create: true,
  });
  t.context.client.sendInboxMessage(req);
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/inbox_message`, req.message),
  );
  t.deepEqual(req.message.identifiers, { cio_id: 'a1b2' });
  t.is(req.message.to, 'user_123');
  t.true(req.message.auto_create);
});

test('#sendInApp: forwards auto_create and a cio_id identifier', (t) => {
  sinon.stub(t.context.client.request, 'post');
  let req = new SendInAppRequest({
    identifiers: { cio_id: 'a1b2' },
    transactional_message_id: 'order_confirmation',
    auto_create: true,
  });
  t.context.client.sendInApp(req);
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/in_app`, req.message));
  t.deepEqual(req.message.identifiers, { cio_id: 'a1b2' });
  t.true(req.message.auto_create);
});

test('sendEmail: cross-copy branded object passes instanceof check', (t) => {
  sinon.stub(t.context.client.request, 'post');

  const brand = Symbol.for('customerio-node.SendEmailRequest');
  const fakeCrossCopyReq = { message: { to: 'test@example.com', identifiers: { id: '2' }, attachments: {} } };
  Object.defineProperty(fakeCrossCopyReq, brand, { value: true });

  t.notThrows(() => t.context.client.sendEmail(fakeCrossCopyReq as any));
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.apiUrl}/send/email`, fakeCrossCopyReq.message),
  );
});

test('constructor: cross-copy branded Region passes instanceof check', (t) => {
  const brand = Symbol.for('customerio-node.Region');
  const fakeRegion = { trackUrl: 'https://track.example.com/api/v1', apiUrl: 'https://api.example.com/v1' };
  Object.defineProperty(fakeRegion, brand, { value: true });

  t.notThrows(() => new APIClient('appKey', { region: fakeRegion as any }));
});

// --- Batch 1: Customers & objects (CDP-6265) ---

const API = RegionUS.apiUrl;

test('#getCustomerActivities: requires customerId', (t) => {
  t.throws(() => (t.context.client.getCustomerActivities as any)(''), { message: 'customerId is required' });
});

test('#getCustomerActivities: validates idType', (t) => {
  t.throws(() => t.context.client.getCustomerActivities('1', { idType: 'nope' as any }), {
    message: 'idType must be one of "id", "cio_id", "email", or "phone"',
  });
});

test('#getCustomerActivities: no options omits the query string', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getCustomerActivities('1');
  t.true(get.calledWith(`${API}/customers/1/activities`));
});

test('#getCustomerActivities: forwards filters as query params', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getCustomerActivities('1', {
    idType: IdentifierType.Email,
    start: 'abc',
    limit: 50,
    type: 'event',
    name: 'signup',
  });
  t.true(get.calledWith(`${API}/customers/1/activities?id_type=email&start=abc&limit=50&type=event&name=signup`));
});

test('#getCustomerMessages: forwards timestamp filters', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getCustomerMessages('1', { start_ts: 100, end_ts: 200, limit: 10 });
  t.true(get.calledWith(`${API}/customers/1/messages?limit=10&start_ts=100&end_ts=200`));
});

test('#getCustomerMessages: requires customerId and validates idType', (t) => {
  t.throws(() => (t.context.client.getCustomerMessages as any)(''), { message: 'customerId is required' });
  t.throws(() => t.context.client.getCustomerMessages('1', { idType: 'nope' as any }), {
    message: 'idType must be one of "id", "cio_id", "email", or "phone"',
  });
});

test('#getCustomerRelationships: paginates and requires customerId', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => (t.context.client.getCustomerRelationships as any)(''), { message: 'customerId is required' });
  t.context.client.getCustomerRelationships('1', { start: 'cur', limit: 5 });
  t.true(get.calledWith(`${API}/customers/1/relationships?start=cur&limit=5`));
});

test('#getCustomerRelationships: sends id_type when it is not the default', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getCustomerRelationships('a@example.com', { limit: 5 }, IdentifierType.Email);
  t.true(get.calledWith(`${API}/customers/a%40example.com/relationships?id_type=email&limit=5`));
  t.context.client.getCustomerRelationships('c1', {}, IdentifierType.CioId);
  t.true(get.calledWith(`${API}/customers/c1/relationships?id_type=cio_id`));
  t.context.client.getCustomerRelationships('1', {}, IdentifierType.Id);
  t.true(get.calledWith(`${API}/customers/1/relationships`));
});

test('#getCustomerRelationships: validates idType before the request', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCustomerRelationships('1', {}, 'nope' as any), {
    message: 'idType must be one of "id", "cio_id", "email", or "phone"',
  });
  t.false(get.called);
});

test('#getCustomerSegments: defaults id_type to id and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => (t.context.client.getCustomerSegments as any)(''), { message: 'customerId is required' });
  t.throws(() => t.context.client.getCustomerSegments('1', 'nope' as any), {
    message: 'idType must be one of "id", "cio_id", "email", or "phone"',
  });
  t.context.client.getCustomerSegments('1');
  t.true(get.calledWith(`${API}/customers/1/segments?id_type=id`));
});

test('#getCustomerSubscriptionPreferences: forwards language and id_type', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => (t.context.client.getCustomerSubscriptionPreferences as any)(''), {
    message: 'customerId is required',
  });
  t.throws(() => t.context.client.getCustomerSubscriptionPreferences('1', { idType: 'nope' as any }), {
    message: 'idType must be one of "id", "cio_id", "email", or "phone"',
  });
  t.context.client.getCustomerSubscriptionPreferences('1', { idType: IdentifierType.CioId, language: 'es-ES' });
  t.true(get.calledWith(`${API}/customers/1/subscription_preferences?id_type=cio_id&language=es-ES`));
});

test('#getCustomerOptouts: gets the optouts path and requires customerId', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => (t.context.client.getCustomerOptouts as any)(''), { message: 'customerId is required' });
  t.context.client.getCustomerOptouts('a b');
  t.true(get.calledWith(`${API}/customers/a%20b/optouts`));
});

test('#updateCustomerOptouts: puts a non-empty optouts array and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  const optouts = [
    { from: '+15551234567', optout: true },
    { from: '+15559876543', optout: false, channel: 'whatsapp' as const },
  ];
  t.throws(() => t.context.client.updateCustomerOptouts('', optouts), { message: 'customerId is required' });
  t.throws(() => t.context.client.updateCustomerOptouts('1', []), { message: 'optouts is required' });
  t.throws(() => (t.context.client.updateCustomerOptouts as any)('1'), { message: 'optouts is required' });
  t.context.client.updateCustomerOptouts('1', optouts);
  t.true(put.calledWith(`${API}/customers/1/optouts`, { optouts }));
});

test('#listOptouts: forwards the sender filter and pagination', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listOptouts({ from: '+15551234567', start: 'MTox', limit: 50 });
  t.true(get.calledWith(`${API}/optouts?from=%2B15551234567&start=MTox&limit=50`));
});

test('#listOptouts: no options omits the query string', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listOptouts();
  t.true(get.calledWith(`${API}/optouts`));
});

test('#searchCustomers: posts filter with pagination query', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const filter: Filter = { and: [{ segment: { id: 7 } }] };
  t.throws(() => (t.context.client.searchCustomers as any)(null), { message: 'filter is required' });
  t.context.client.searchCustomers(filter, { limit: 100 });
  t.true(post.calledWith(`${API}/customers?limit=100`, { filter }));
});

test('#getCustomersAttributes: posts a non-empty ids array', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.getCustomersAttributes([]), { message: 'ids is required' });
  t.throws(() => (t.context.client.getCustomersAttributes as any)('1'), { message: 'ids is required' });
  t.context.client.getCustomersAttributes(['1', '2']);
  t.true(post.calledWith(`${API}/customers/attributes`, { ids: ['1', '2'] }));
});

test('#getCustomersAttributes: forwards id_type and validates it', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.getCustomersAttributes(['1'], 'nope' as any), {
    message: 'idType must be one of "id", "cio_id", "email", or "phone"',
  });
  t.context.client.getCustomersAttributes(['a@example.com'], IdentifierType.Email);
  t.true(post.calledWith(`${API}/customers/attributes?id_type=email`, { ids: ['a@example.com'] }));
});

test('#getObjectAttributes: builds the object path and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getObjectAttributes('', 'acme'), { message: 'objectTypeId is required' });
  t.throws(() => t.context.client.getObjectAttributes(1, ''), { message: 'objectId is required' });
  t.throws(() => t.context.client.getObjectAttributes(1, 'acme', 'id' as any), {
    message: 'idType must be one of "object_id" or "cio_object_id"',
  });
  t.context.client.getObjectAttributes(1, 'acme', 'cio_object_id');
  t.true(get.calledWith(`${API}/objects/1/acme/attributes?id_type=cio_object_id`));
});

test('#getObjectRelationships: paginates the object relationships path', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getObjectRelationships('', 'acme'), { message: 'objectTypeId is required' });
  t.throws(() => t.context.client.getObjectRelationships(1, ''), { message: 'objectId is required' });
  t.throws(() => t.context.client.getObjectRelationships(1, 'acme', { idType: 'id' as any }), {
    message: 'idType must be one of "object_id" or "cio_object_id"',
  });
  t.context.client.getObjectRelationships(1, 'acme', { idType: 'object_id', start: 'c', limit: 20 });
  t.true(get.calledWith(`${API}/objects/1/acme/relationships?id_type=object_id&start=c&limit=20`));
});

test('#findObjects: posts object_type_id + filter with pagination', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const filter: ObjectFilter = {
    and: [{ object_attribute: { field: 'name', operator: FilterOperator.Eq, value: 'acme', type_id: 1 } }],
  };
  t.throws(() => t.context.client.findObjects('', filter), { message: 'objectTypeId is required' });
  t.throws(() => (t.context.client.findObjects as any)(1, null), { message: 'filter is required' });
  t.context.client.findObjects(1, filter, { start: 'c' });
  t.true(post.calledWith(`${API}/objects?start=c`, { object_type_id: 1, filter }));
});

test('#findObjects: accepts a top-level not object filter', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const filter: ObjectFilter = {
    not: { object_attribute: { field: 'archived', operator: FilterOperator.Exists, type_id: 1 } },
  };
  t.context.client.findObjects(1, filter);
  t.true(post.calledWith(`${API}/objects`, { object_type_id: 1, filter }));
});

test('#searchCustomers: accepts a top-level not audience filter', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const filter: Filter = { not: { segment: { id: 7 } } };
  t.context.client.searchCustomers(filter);
  t.true(post.calledWith(`${API}/customers`, { filter }));
});

test('#listObjectTypes: gets the object_types endpoint', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listObjectTypes();
  t.true(get.calledWith(`${API}/object_types`));
});

test('#listActivities: forwards filters and validates idType', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.listActivities({ idType: 'nope' as any }), {
    message: 'idType must be one of "id", "cio_id", "email", or "phone"',
  });
  t.context.client.listActivities({ type: 'event', deleted: true, customerId: '1', idType: IdentifierType.Id });
  t.true(get.calledWith(`${API}/activities?type=event&deleted=true&customer_id=1&id_type=id`));
});

test('#listActivities: no options omits the query string', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listActivities();
  t.true(get.calledWith(`${API}/activities`));
});

test('#getAttributes: success with type phone', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getAttributes('+15555550100', IdentifierType.Phone);
  t.true(get.calledOnceWithExactly(`${API}/customers/%2B15555550100/attributes?id_type=phone`));
});

test('#getCustomerActivities: accepts idType phone', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getCustomerActivities('+15555550100', { idType: IdentifierType.Phone, limit: 5 });
  t.true(get.calledOnceWithExactly(`${API}/customers/%2B15555550100/activities?id_type=phone&limit=5`));
});

test('#getCustomerMessages: accepts idType phone', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getCustomerMessages('+15555550100', { idType: IdentifierType.Phone });
  t.true(get.calledOnceWithExactly(`${API}/customers/%2B15555550100/messages?id_type=phone`));
});

test('#getCustomerRelationships: sends id_type phone', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getCustomerRelationships('+15555550100', { limit: 5 }, IdentifierType.Phone);
  t.true(get.calledOnceWithExactly(`${API}/customers/%2B15555550100/relationships?id_type=phone&limit=5`));
});

test('#getCustomerSegments: accepts idType phone', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getCustomerSegments('+15555550100', IdentifierType.Phone);
  t.true(get.calledOnceWithExactly(`${API}/customers/%2B15555550100/segments?id_type=phone`));
});

test('#getCustomerSubscriptionPreferences: accepts idType phone', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getCustomerSubscriptionPreferences('+15555550100', { idType: IdentifierType.Phone });
  t.true(get.calledOnceWithExactly(`${API}/customers/%2B15555550100/subscription_preferences?id_type=phone`));
});

test('#getCustomersAttributes: accepts idType phone', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.getCustomersAttributes(['+15555550100', '+15555550101'], IdentifierType.Phone);
  t.true(
    post.calledOnceWithExactly(`${API}/customers/attributes?id_type=phone`, { ids: ['+15555550100', '+15555550101'] }),
  );
});

test('#listActivities: accepts idType phone', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listActivities({ customerId: '+15555550100', idType: IdentifierType.Phone });
  t.true(get.calledOnceWithExactly(`${API}/activities?customer_id=%2B15555550100&id_type=phone`));
});

// --- Batch 2: Segments & subscriptions (CDP-6266) ---

test('#listSegments: gets the segments endpoint', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listSegments();
  t.true(get.calledWith(`${API}/segments`));
});

test('#createSegment: posts a segment wrapped under `segment`', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.createSegment as any)(null), { message: 'segment is required' });
  t.throws(() => (t.context.client.createSegment as any)('nope'), { message: 'segment is required' });
  t.throws(() => (t.context.client.createSegment as any)({}), { message: 'segment.name is required' });
  t.context.client.createSegment({ name: 'VIPs', description: 'high value' });
  t.true(post.calledWith(`${API}/segments`, { segment: { name: 'VIPs', description: 'high value' } }));
});

test('#getSegment: gets a single segment and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getSegment(''), { message: 'segmentId is required' });
  t.context.client.getSegment(7);
  t.true(get.calledWith(`${API}/segments/7`));
});

test('#deleteSegment: deletes a segment and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => t.context.client.deleteSegment(''), { message: 'segmentId is required' });
  t.context.client.deleteSegment(7);
  t.true(destroy.calledWith(`${API}/segments/7`));
});

test('#getSegmentCustomerCount: gets the count endpoint and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getSegmentCustomerCount(''), { message: 'segmentId is required' });
  t.context.client.getSegmentCustomerCount(7);
  t.true(get.calledWith(`${API}/segments/7/customer_count`));
});

test('#getSegmentMembership: paginates the membership endpoint', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getSegmentMembership(''), { message: 'segmentId is required' });
  t.context.client.getSegmentMembership(7, { start: 'cur', limit: 50 });
  t.true(get.calledWith(`${API}/segments/7/membership?start=cur&limit=50`));
});

test('#getSegmentMembership: omits the query string with no options', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getSegmentMembership(7);
  t.true(get.calledWith(`${API}/segments/7/membership`));
});

test('#getSegmentUsedBy: gets the used_by endpoint and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getSegmentUsedBy(''), { message: 'segmentId is required' });
  t.context.client.getSegmentUsedBy(7);
  t.true(get.calledWith(`${API}/segments/7/used_by`));
});

test('#listSubscriptionTopics: gets the subscription_topics endpoint', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listSubscriptionTopics();
  t.true(get.calledWith(`${API}/subscription_topics`));
});

test('#listSubscriptionChannels: gets the subscription_channels endpoint', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listSubscriptionChannels();
  t.true(get.calledWith(`${API}/subscription_channels`));
});

test('#getSubscriptionCenterToken: gets the token endpoint and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getSubscriptionCenterToken(''), { message: 'customerId is required' });
  t.context.client.getSubscriptionCenterToken('1');
  t.true(get.calledWith(`${API}/subscription_center/1/token`));
});

// --- Batch 3: Transactional message management (CDP-6267) ---

test('#listTransactionalMessages: gets the transactional endpoint', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listTransactionalMessages();
  t.true(get.calledWith(`${API}/transactional`));
});

test('#getTransactionalMessage: gets one message and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getTransactionalMessage(''), { message: 'transactionalId is required' });
  t.context.client.getTransactionalMessage(3);
  t.true(get.calledWith(`${API}/transactional/3`));
});

test('#getTransactionalMessageContents: gets the contents endpoint and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getTransactionalMessageContents(''), { message: 'transactionalId is required' });
  t.context.client.getTransactionalMessageContents(3);
  t.true(get.calledWith(`${API}/transactional/3/contents`));
});

test('#getTransactionalMessageContent: gets one content variant and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getTransactionalMessageContent('', 5), { message: 'transactionalId is required' });
  t.throws(() => t.context.client.getTransactionalMessageContent(3, ''), { message: 'contentId is required' });
  t.context.client.getTransactionalMessageContent(3, 5);
  t.true(get.calledWith(`${API}/transactional/3/contents/5`));
});

test('#getTransactionalMessageLanguage: gets a translation and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getTransactionalMessageLanguage('', 'en'), {
    message: 'transactionalId is required',
  });
  t.throws(() => t.context.client.getTransactionalMessageLanguage(3, ''), { message: 'language is required' });
  t.context.client.getTransactionalMessageLanguage(3, 'en-US');
  t.true(get.calledWith(`${API}/transactional/3/language/en-US`));
});

test('#updateTransactionalMessageLanguage: puts the translation body and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateTransactionalMessageLanguage('', 'en', {}), {
    message: 'transactionalId is required',
  });
  t.throws(() => t.context.client.updateTransactionalMessageLanguage(3, '', {}), { message: 'language is required' });
  t.context.client.updateTransactionalMessageLanguage(3, 'en-US', { subject: 'Hi' });
  t.true(put.calledWith(`${API}/transactional/3/language/en-US`, { subject: 'Hi' }));
  t.context.client.updateTransactionalMessageLanguage(3, 'fr');
  t.true(put.calledWith(`${API}/transactional/3/language/fr`, {}));
});

test('#getTransactionalMessageDeliveries: forwards filters and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getTransactionalMessageDeliveries(''), { message: 'transactionalId is required' });
  t.context.client.getTransactionalMessageDeliveries(3, {
    metric: 'delivered',
    limit: 50,
    start_ts: 100,
    end_ts: 200,
    get_tracked_responses: true,
  });
  t.true(
    get.calledWith(
      `${API}/transactional/3/messages?limit=50&metric=delivered&start_ts=100&end_ts=200&get_tracked_responses=true`,
    ),
  );
});

test('#getTransactionalMessageDeliveries: omits the query string with no options', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getTransactionalMessageDeliveries(3);
  t.true(get.calledWith(`${API}/transactional/3/messages`));
});

test('#getTransactionalMessageMetrics: forwards period/steps and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getTransactionalMessageMetrics(''), { message: 'transactionalId is required' });
  t.context.client.getTransactionalMessageMetrics(3, { period: 'days', steps: 14 });
  t.true(get.calledWith(`${API}/transactional/3/metrics?period=days&steps=14`));
});

test('#getTransactionalMessageLinkMetrics: forwards unique and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getTransactionalMessageLinkMetrics(''), {
    message: 'transactionalId is required',
  });
  t.context.client.getTransactionalMessageLinkMetrics(3, { period: 'weeks', steps: 4, unique: true });
  t.true(get.calledWith(`${API}/transactional/3/metrics/links?period=weeks&steps=4&unique=true`));
});

test('#updateTransactionalMessageContent: puts the content body and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateTransactionalMessageContent('', 5, {}), {
    message: 'transactionalId is required',
  });
  t.throws(() => t.context.client.updateTransactionalMessageContent(3, '', {}), { message: 'contentId is required' });
  t.context.client.updateTransactionalMessageContent(3, 5, { body: 'Updated' });
  t.true(put.calledWith(`${API}/transactional/3/content/5`, { body: 'Updated' }));
  t.context.client.updateTransactionalMessageContent(3, 6);
  t.true(put.calledWith(`${API}/transactional/3/content/6`, {}));
});

// --- Batch 4: Campaigns (CDP-6268) ---

test('#listCampaigns: gets the campaigns endpoint', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listCampaigns();
  t.true(get.calledWith(`${API}/campaigns`));
});

test('#getCampaign: gets one campaign and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCampaign(''), { message: 'campaignId is required' });
  t.context.client.getCampaign(9);
  t.true(get.calledWith(`${API}/campaigns/9`));
});

test('#getCampaignActions: lists actions with optional start', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCampaignActions(''), { message: 'campaignId is required' });
  t.context.client.getCampaignActions(9);
  t.true(get.calledWith(`${API}/campaigns/9/actions`));
  t.context.client.getCampaignActions(9, { start: 'cur' });
  t.true(get.calledWith(`${API}/campaigns/9/actions?start=cur`));
});

test('#getCampaignAction: gets one action and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCampaignAction('', 2), { message: 'campaignId is required' });
  t.throws(() => t.context.client.getCampaignAction(9, ''), { message: 'actionId is required' });
  t.context.client.getCampaignAction(9, 2);
  t.true(get.calledWith(`${API}/campaigns/9/actions/2`));
});

test('#updateCampaignAction: puts the body and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateCampaignAction('', 2, {}), { message: 'campaignId is required' });
  t.throws(() => t.context.client.updateCampaignAction(9, '', {}), { message: 'actionId is required' });
  t.context.client.updateCampaignAction(9, 2, { body: 'x' });
  t.true(put.calledWith(`${API}/campaigns/9/actions/2`, { body: 'x' }));
  t.context.client.updateCampaignAction(9, 2);
  t.true(put.calledWith(`${API}/campaigns/9/actions/2`, {}));
});

test('#getCampaignActionLanguage: gets a translation and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCampaignActionLanguage('', 2, 'en'), { message: 'campaignId is required' });
  t.throws(() => t.context.client.getCampaignActionLanguage(9, '', 'en'), { message: 'actionId is required' });
  t.throws(() => t.context.client.getCampaignActionLanguage(9, 2, ''), { message: 'language is required' });
  t.context.client.getCampaignActionLanguage(9, 2, 'en-US');
  t.true(get.calledWith(`${API}/campaigns/9/actions/2/language/en-US`));
});

test('#updateCampaignActionLanguage: puts the translation and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateCampaignActionLanguage('', 2, 'en', {}), {
    message: 'campaignId is required',
  });
  t.throws(() => t.context.client.updateCampaignActionLanguage(9, '', 'en', {}), { message: 'actionId is required' });
  t.throws(() => t.context.client.updateCampaignActionLanguage(9, 2, '', {}), { message: 'language is required' });
  t.context.client.updateCampaignActionLanguage(9, 2, 'fr', { subject: 'Bonjour' });
  t.true(put.calledWith(`${API}/campaigns/9/actions/2/language/fr`, { subject: 'Bonjour' }));
  t.context.client.updateCampaignActionLanguage(9, 2, 'fr');
  t.true(put.calledWith(`${API}/campaigns/9/actions/2/language/fr`, {}));
});

test('#getCampaignActionMetrics: forwards version + window (no type) and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCampaignActionMetrics('', 2), { message: 'campaignId is required' });
  t.throws(() => t.context.client.getCampaignActionMetrics(9, ''), { message: 'actionId is required' });
  t.context.client.getCampaignActionMetrics(9, 2, { version: '2', period: 'days', steps: 7 });
  t.true(get.calledWith(`${API}/campaigns/9/actions/2/metrics?version=2&period=days&steps=7`));
});

test('#getCampaignActionMetricsLinks: forwards unique and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCampaignActionMetricsLinks('', 2), { message: 'campaignId is required' });
  t.throws(() => t.context.client.getCampaignActionMetricsLinks(9, ''), { message: 'actionId is required' });
  t.context.client.getCampaignActionMetricsLinks(9, 2, { period: 'weeks', steps: 4, unique: true });
  t.true(get.calledWith(`${API}/campaigns/9/actions/2/metrics/links?period=weeks&steps=4&unique=true`));
});

test('#getCampaignMetrics: forwards version + options and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCampaignMetrics(''), { message: 'campaignId is required' });
  t.context.client.getCampaignMetrics(9, { version: '1', res: 'daily', tz: 'America/New_York', start: 100, end: 200 });
  t.true(get.calledWith(`${API}/campaigns/9/metrics?version=1&res=daily&tz=America%2FNew_York&start=100&end=200`));
});

test('#getCampaignMetricsLinks: forwards unique and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCampaignMetricsLinks(''), { message: 'campaignId is required' });
  t.context.client.getCampaignMetricsLinks(9, { period: 'days', steps: 30, unique: true });
  t.true(get.calledWith(`${API}/campaigns/9/metrics/links?period=days&steps=30&unique=true`));
});

test('#getCampaignJourneyMetrics: requires window + resolution', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCampaignJourneyMetrics('', { start: 1, end: 2, res: 'days' }), {
    message: 'campaignId is required',
  });
  t.throws(() => (t.context.client.getCampaignJourneyMetrics as any)(9, null), {
    message: 'options.start is required',
  });
  t.throws(() => (t.context.client.getCampaignJourneyMetrics as any)(9, { end: 2, res: 'days' }), {
    message: 'options.start is required',
  });
  t.throws(() => (t.context.client.getCampaignJourneyMetrics as any)(9, { start: 1, res: 'days' }), {
    message: 'options.end is required',
  });
  t.throws(() => (t.context.client.getCampaignJourneyMetrics as any)(9, { start: 1, end: 2 }), {
    message: 'options.res is required',
  });
  t.context.client.getCampaignJourneyMetrics(9, { start: 100, end: 200, res: 'daily' });
  t.true(get.calledWith(`${API}/campaigns/9/journey_metrics?start=100&end=200&resolution=daily`));
});

test('#getCampaignMessages: forwards filters and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCampaignMessages(''), { message: 'campaignId is required' });
  t.context.client.getCampaignMessages(9, { type: 'email', metric: 'delivered', drafts: true, limit: 50 });
  t.true(get.calledWith(`${API}/campaigns/9/messages?limit=50&type=email&metric=delivered&drafts=true`));
});

test('#getBroadcastTriggerStatus: gets the trigger status and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getBroadcastTriggerStatus('', 5), { message: 'broadcastId is required' });
  t.throws(() => t.context.client.getBroadcastTriggerStatus(1, ''), { message: 'triggerId is required' });
  t.context.client.getBroadcastTriggerStatus(1, 5);
  t.true(get.calledWith(`${API}/campaigns/1/triggers/5`));
});

test('#getBroadcastTriggerErrors: paginates and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getBroadcastTriggerErrors('', 5), { message: 'broadcastId is required' });
  t.throws(() => t.context.client.getBroadcastTriggerErrors(1, ''), { message: 'triggerId is required' });
  t.context.client.getBroadcastTriggerErrors(1, 5, { start: 'c', limit: 10 });
  t.true(get.calledWith(`${API}/campaigns/1/triggers/5/errors?start=c&limit=10`));
});

test('#cancelBroadcastTrigger: posts to triggers/{id}/cancel (no body) and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.cancelBroadcastTrigger('', 5), { message: 'broadcastId is required' });
  t.throws(() => t.context.client.cancelBroadcastTrigger(1, ''), { message: 'triggerId is required' });
  t.context.client.cancelBroadcastTrigger(1, 5);
  t.true(post.calledOnceWithExactly(`${API}/campaigns/1/triggers/5/cancel`));
});

// --- Batch 5: Broadcasts (CDP-6269) ---

test('#listBroadcasts: gets the broadcasts endpoint', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listBroadcasts();
  t.true(get.calledWith(`${API}/broadcasts`));
});

test('#getBroadcast: gets one broadcast and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getBroadcast(''), { message: 'broadcastId is required' });
  t.context.client.getBroadcast(4);
  t.true(get.calledWith(`${API}/broadcasts/4`));
});

test('#getBroadcastActions: lists actions and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getBroadcastActions(''), { message: 'broadcastId is required' });
  t.context.client.getBroadcastActions(4);
  t.true(get.calledWith(`${API}/broadcasts/4/actions`));
});

test('#getBroadcastAction: gets one action and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getBroadcastAction('', 2), { message: 'broadcastId is required' });
  t.throws(() => t.context.client.getBroadcastAction(4, ''), { message: 'actionId is required' });
  t.context.client.getBroadcastAction(4, 2);
  t.true(get.calledWith(`${API}/broadcasts/4/actions/2`));
});

test('#updateBroadcastAction: puts the body and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateBroadcastAction('', 2, {}), { message: 'broadcastId is required' });
  t.throws(() => t.context.client.updateBroadcastAction(4, '', {}), { message: 'actionId is required' });
  t.context.client.updateBroadcastAction(4, 2, { body: 'x' });
  t.true(put.calledWith(`${API}/broadcasts/4/actions/2`, { body: 'x' }));
  t.context.client.updateBroadcastAction(4, 2);
  t.true(put.calledWith(`${API}/broadcasts/4/actions/2`, {}));
});

test('#getBroadcastActionLanguage: gets a translation and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getBroadcastActionLanguage('', 2, 'en'), { message: 'broadcastId is required' });
  t.throws(() => t.context.client.getBroadcastActionLanguage(4, '', 'en'), { message: 'actionId is required' });
  t.throws(() => t.context.client.getBroadcastActionLanguage(4, 2, ''), { message: 'language is required' });
  t.context.client.getBroadcastActionLanguage(4, 2, 'en-US');
  t.true(get.calledWith(`${API}/broadcasts/4/actions/2/language/en-US`));
});

test('#updateBroadcastActionLanguage: puts the translation and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateBroadcastActionLanguage('', 2, 'en', {}), {
    message: 'broadcastId is required',
  });
  t.throws(() => t.context.client.updateBroadcastActionLanguage(4, '', 'en', {}), { message: 'actionId is required' });
  t.throws(() => t.context.client.updateBroadcastActionLanguage(4, 2, '', {}), { message: 'language is required' });
  t.context.client.updateBroadcastActionLanguage(4, 2, 'fr', { subject: 'Bonjour' });
  t.true(put.calledWith(`${API}/broadcasts/4/actions/2/language/fr`, { subject: 'Bonjour' }));
  t.context.client.updateBroadcastActionLanguage(4, 2, 'fr');
  t.true(put.calledWith(`${API}/broadcasts/4/actions/2/language/fr`, {}));
});

test('#getBroadcastActionMetrics: forwards options and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getBroadcastActionMetrics('', 2), { message: 'broadcastId is required' });
  t.throws(() => t.context.client.getBroadcastActionMetrics(4, ''), { message: 'actionId is required' });
  t.context.client.getBroadcastActionMetrics(4, 2, { period: 'days', steps: 7 });
  t.true(get.calledWith(`${API}/broadcasts/4/actions/2/metrics?period=days&steps=7`));
});

test('#getBroadcastActionMetricsLinks: forwards options and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getBroadcastActionMetricsLinks('', 2), { message: 'broadcastId is required' });
  t.throws(() => t.context.client.getBroadcastActionMetricsLinks(4, ''), { message: 'actionId is required' });
  t.context.client.getBroadcastActionMetricsLinks(4, 2, { period: 'weeks', steps: 4, unique: true });
  t.true(get.calledWith(`${API}/broadcasts/4/actions/2/metrics/links?period=weeks&steps=4&unique=true`));
});

test('#getBroadcastMetrics: forwards options and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getBroadcastMetrics(''), { message: 'broadcastId is required' });
  t.context.client.getBroadcastMetrics(4, { period: 'days', steps: 30, type: 'email' });
  t.true(get.calledWith(`${API}/broadcasts/4/metrics?period=days&steps=30&type=email`));
});

test('#getBroadcastMetricsLinks: forwards unique and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getBroadcastMetricsLinks(''), { message: 'broadcastId is required' });
  t.context.client.getBroadcastMetricsLinks(4, { period: 'days', steps: 30, unique: true });
  t.true(get.calledWith(`${API}/broadcasts/4/metrics/links?period=days&steps=30&unique=true`));
});

test('#getBroadcastMessages: forwards filters and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getBroadcastMessages(''), { message: 'broadcastId is required' });
  t.context.client.getBroadcastMessages(4, { metric: 'delivered', type: 'email', limit: 50 });
  t.true(get.calledWith(`${API}/broadcasts/4/messages?limit=50&metric=delivered&type=email`));
});

test('#getBroadcastTriggers: gets the triggers endpoint and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getBroadcastTriggers(''), { message: 'broadcastId is required' });
  t.context.client.getBroadcastTriggers(4);
  t.true(get.calledWith(`${API}/broadcasts/4/triggers`));
});

// --- Batch 6: Newsletters — core (CDP-6270) ---

test('#listNewsletters: forwards pagination + sort', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listNewsletters();
  t.true(get.calledWith(`${API}/newsletters`));
  t.context.client.listNewsletters({ start: 'c', limit: 25, sort: 'desc' });
  t.true(get.calledWith(`${API}/newsletters?start=c&limit=25&sort=desc`));
});

test('#createNewsletter: posts the body', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const newsletter = { name: 'Weekly', recipients: { segment: { id: 7 } } };
  t.context.client.createNewsletter(newsletter);
  t.true(post.calledWith(`${API}/newsletters`, newsletter));
  t.context.client.createNewsletter();
  t.true(post.calledWith(`${API}/newsletters`, {}));
});

test('#createNewsletter: sends trigger_mode as given', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const repeatable = { name: 'Weekly', trigger_mode: 'api', recipients: { and: [{ or: [{ segment: { id: 7 } }] }] } };
  t.context.client.createNewsletter(repeatable);
  t.true(post.calledOnceWithExactly(`${API}/newsletters`, repeatable));
});

test('#getNewsletter: gets one and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getNewsletter(''), { message: 'newsletterId is required' });
  t.context.client.getNewsletter(8);
  t.true(get.calledWith(`${API}/newsletters/8`));
});

test('#deleteNewsletter: deletes and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => t.context.client.deleteNewsletter(''), { message: 'newsletterId is required' });
  t.context.client.deleteNewsletter(8);
  t.true(destroy.calledWith(`${API}/newsletters/8`));
});

test('#getNewsletterContents: lists contents and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getNewsletterContents(''), { message: 'newsletterId is required' });
  t.context.client.getNewsletterContents(8);
  t.true(get.calledWith(`${API}/newsletters/8/contents`));
});

test('#getNewsletterContent: gets one content and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getNewsletterContent('', 3), { message: 'newsletterId is required' });
  t.throws(() => t.context.client.getNewsletterContent(8, ''), { message: 'contentId is required' });
  t.context.client.getNewsletterContent(8, 3);
  t.true(get.calledWith(`${API}/newsletters/8/contents/3`));
});

test('#updateNewsletterContent: puts the body and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateNewsletterContent('', 3, {}), { message: 'newsletterId is required' });
  t.throws(() => t.context.client.updateNewsletterContent(8, '', {}), { message: 'contentId is required' });
  t.context.client.updateNewsletterContent(8, 3, { subject: 'Hi' });
  t.true(put.calledWith(`${API}/newsletters/8/contents/3`, { subject: 'Hi' }));
  t.context.client.updateNewsletterContent(8, 3);
  t.true(put.calledWith(`${API}/newsletters/8/contents/3`, {}));
});

test('#getNewsletterContentMetrics: forwards options and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getNewsletterContentMetrics('', 3), { message: 'newsletterId is required' });
  t.throws(() => t.context.client.getNewsletterContentMetrics(8, ''), { message: 'contentId is required' });
  t.context.client.getNewsletterContentMetrics(8, 3, { period: 'days', steps: 7 });
  t.true(get.calledWith(`${API}/newsletters/8/contents/3/metrics?period=days&steps=7`));
});

test('#getNewsletterContentMetricsLinks: forwards options and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getNewsletterContentMetricsLinks('', 3), { message: 'newsletterId is required' });
  t.throws(() => t.context.client.getNewsletterContentMetricsLinks(8, ''), { message: 'contentId is required' });
  t.context.client.getNewsletterContentMetricsLinks(8, 3, { period: 'weeks', steps: 4, unique: true });
  t.true(get.calledWith(`${API}/newsletters/8/contents/3/metrics/links?period=weeks&steps=4&unique=true`));
});

test('#getNewsletterMetrics: forwards options and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getNewsletterMetrics(''), { message: 'newsletterId is required' });
  t.context.client.getNewsletterMetrics(8, { period: 'days', steps: 30 });
  t.true(get.calledWith(`${API}/newsletters/8/metrics?period=days&steps=30`));
});

test('#getNewsletterMetricsLinks: forwards unique and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getNewsletterMetricsLinks(''), { message: 'newsletterId is required' });
  t.context.client.getNewsletterMetricsLinks(8, { period: 'days', steps: 30, unique: true });
  t.true(get.calledWith(`${API}/newsletters/8/metrics/links?period=days&steps=30&unique=true`));
});

test('#getNewsletterMessages: forwards filters and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getNewsletterMessages(''), { message: 'newsletterId is required' });
  t.context.client.getNewsletterMessages(8, {
    metric: 'delivered',
    type: 'email',
    limit: 50,
    get_tracked_responses: true,
  });
  t.true(
    get.calledWith(`${API}/newsletters/8/messages?limit=50&metric=delivered&type=email&get_tracked_responses=true`),
  );
});

test('#sendNewsletter: posts send settings and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.sendNewsletter(''), { message: 'newsletterId is required' });
  t.context.client.sendNewsletter(8, { rate_limit_email_rate: 100 });
  t.true(post.calledWith(`${API}/newsletters/8/send`, { rate_limit_email_rate: 100 }));
  t.context.client.sendNewsletter(8);
  t.true(post.calledWith(`${API}/newsletters/8/send`, {}));
});

test('#scheduleNewsletter: posts schedule settings and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.scheduleNewsletter(''), { message: 'newsletterId is required' });
  const schedule = { scheduled_at: 1719792000, timezone: 'America/New_York' };
  t.context.client.scheduleNewsletter(8, schedule);
  t.true(post.calledWith(`${API}/newsletters/8/schedule`, schedule));
  t.context.client.scheduleNewsletter(8);
  t.true(post.calledWith(`${API}/newsletters/8/schedule`, {}));
});

test('#triggerNewsletter: posts to newsletters/{id}/triggers and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.triggerNewsletter(''), { message: 'newsletterId is required' });
  t.false(post.called);

  t.context.client.triggerNewsletter(3);
  t.deepEqual(post.lastCall.args, [`${API}/newsletters/3/triggers`, {}]);
  t.context.client.triggerNewsletter(3, {}, {}, {});
  t.deepEqual(post.lastCall.args, [`${API}/newsletters/3/triggers`, {}]);
  t.context.client.triggerNewsletter(3, { headline: 'Roadrunner spotted' });
  t.deepEqual(post.lastCall.args, [`${API}/newsletters/3/triggers`, { data: { headline: 'Roadrunner spotted' } }]);
  t.context.client.triggerNewsletter('%&*/test.#@!~', undefined, { ids: ['id1'] });
  t.deepEqual(post.lastCall.args, [
    `${API}/newsletters/${encodeURIComponent('%&*/test.#@!~')}/triggers`,
    { ids: ['id1'] },
  ]);
});

test('#triggerNewsletter: sends each recipient form with its own flags only', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const url = `${API}/newsletters/3/triggers`;
  const all = {
    id_ignore_missing: true,
    email_ignore_missing: true,
    email_add_duplicates: true,
    phone_ignore_missing: true,
    phone_add_duplicates: true,
  };
  const per_user_data = [{ id: 'id1', data: { voucher_code: 'FESwYm' } }, { phone: '+12065550101' }];
  const data_file_url = 'https://myFile.example.com';
  const recipients = { and: [{ segment: { id: 3 } }] };
  const cases: [Record<string, unknown>, Record<string, unknown>][] = [
    [{ recipients }, { recipients: { recipients } }],
    [recipients, { recipients }],
    [
      { ids: ['id1'], ...all, extra: true },
      { ids: ['id1'], id_ignore_missing: true },
    ],
    [
      { emails: ['recipient1@example.com'], ...all },
      { emails: ['recipient1@example.com'], email_ignore_missing: true, email_add_duplicates: true },
    ],
    [
      { phones: ['+12065550101'], ...all },
      { phones: ['+12065550101'], phone_ignore_missing: true, phone_add_duplicates: true },
    ],
    [
      { per_user_data, ...all, ids: ['id2'] },
      { ids: ['id2'], id_ignore_missing: true },
    ],
    [
      { per_user_data, ...all },
      { per_user_data, ...all },
    ],
    [
      { data_file_url, ...all },
      { data_file_url, ...all },
    ],
  ];
  cases.forEach(([given, sent]) => {
    t.context.client.triggerNewsletter(3, { headline: 'h' }, given);
    t.deepEqual(post.lastCall.args, [url, { data: { headline: 'h' }, ...sent }]);
  });
});

test('#triggerNewsletter: sends the trigger options at the top level', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const url = `${API}/newsletters/3/triggers`;
  const rateLimit: NewsletterRateLimit = { rate: 1000, period: 'hour' };
  const options: NewsletterTriggerOptions = {
    scheduled_at: 1796128200,
    expires_after: 3600,
    rate_limit: rateLimit,
    filter: { device_attribute: { field: 'id', operator: FilterOperator.Exists } },
  };
  t.context.client.triggerNewsletter(3, undefined, { ids: ['id1', 'id4'] }, options);
  t.deepEqual(post.lastCall.args, [url, { ids: ['id1', 'id4'], ...options }]);
  t.is(
    JSON.stringify(post.lastCall.args[1]),
    '{"ids":["id1","id4"],"scheduled_at":1796128200,"expires_after":3600,"rate_limit":{"rate":1000,"period":"hour"},"filter":{"device_attribute":{"field":"id","operator":"exists"}}}',
  );

  t.context.client.triggerNewsletter(3, undefined, undefined, { scheduled_at: 0, expires_after: 0 });
  t.deepEqual(post.lastCall.args, [url, { scheduled_at: 0, expires_after: 0 }]);
  t.context.client.triggerNewsletter(3, undefined, undefined, {
    rate_limit: { rate: 50, period: 'minute', spread: false },
  });
  t.deepEqual(post.lastCall.args, [url, { rate_limit: { rate: 50, period: 'minute', spread: false } }]);
  t.context.client.triggerNewsletter(3, { a: 1 }, undefined, { scheduled_at: undefined, filter: undefined });
  t.deepEqual(post.lastCall.args, [url, { data: { a: 1 } }]);

  // @ts-expect-error period is minute, hour or day
  const week: NewsletterRateLimit = { rate: 1, period: 'week' };
  // @ts-expect-error only the documented trigger options are accepted
  const extra: NewsletterTriggerOptions = { audience: true };
  t.is(week.period as string, 'week');
  t.truthy(extra);
});

test('#triggerNewsletter: sends the same body triggerBroadcast sends for the same arguments', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const options = { scheduled_at: 1796128200, rate_limit: { rate: 10, period: 'day' as const } };
  const calls: [Record<string, unknown> | undefined, Record<string, unknown> | undefined][] = [
    [undefined, undefined],
    [{ type: 'data' }, { segment: { id: 7 } }],
    [{ type: 'data' }, { emails: ['test@example.com'], email_ignore_missing: true, ids: [] }],
    [undefined, { phones: ['+12065550101'], phone_add_duplicates: true }],
  ];
  calls.forEach(([data, recipients]) => {
    t.context.client.triggerBroadcast(1, data, recipients, options);
    const broadcast = JSON.stringify(post.lastCall.args[1]);
    t.context.client.triggerNewsletter(3, data, recipients, options);
    t.is(JSON.stringify(post.lastCall.args[1]), broadcast);
  });
});

test('#cancelNewsletterTrigger: posts to triggers/{id}/cancel (no body) and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.cancelNewsletterTrigger('', 12), { message: 'newsletterId is required' });
  t.throws(() => t.context.client.cancelNewsletterTrigger(3, ''), { message: 'triggerId is required' });
  t.false(post.called);
  t.context.client.cancelNewsletterTrigger(3, 12);
  t.true(post.calledOnceWithExactly(`${API}/newsletters/3/triggers/12/cancel`));
  t.context.client.cancelNewsletterTrigger('3/', '12 ');
  t.deepEqual(post.lastCall.args, [
    `${API}/newsletters/${encodeURIComponent('3/')}/triggers/${encodeURIComponent('12 ')}/cancel`,
  ]);
});

test('#activateNewsletter: posts to activate (no body) and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.activateNewsletter(''), { message: 'newsletterId is required' });
  t.false(post.called);
  t.context.client.activateNewsletter(3);
  t.true(post.calledOnceWithExactly(`${API}/newsletters/3/activate`));
  t.context.client.activateNewsletter('3/');
  t.deepEqual(post.lastCall.args, [`${API}/newsletters/${encodeURIComponent('3/')}/activate`]);
});

// --- Batch 7: Newsletters — localization & test groups (CDP-6271) ---

test('#createNewsletterLanguage: posts the body and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.createNewsletterLanguage(''), { message: 'newsletterId is required' });
  const variation = { language: 'fr', subject: 'Bonjour', body: '<p>Bonjour</p>' };
  t.context.client.createNewsletterLanguage(8, variation);
  t.true(post.calledWith(`${API}/newsletters/8/language`, variation));
  t.context.client.createNewsletterLanguage(8);
  t.true(post.calledWith(`${API}/newsletters/8/language`, {}));
});

test('#getNewsletterLanguage: gets a translation and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getNewsletterLanguage('', 'en'), { message: 'newsletterId is required' });
  t.throws(() => t.context.client.getNewsletterLanguage(8, ''), { message: 'language is required' });
  t.context.client.getNewsletterLanguage(8, 'en-US');
  t.true(get.calledWith(`${API}/newsletters/8/language/en-US`));
});

test('#updateNewsletterLanguage: puts the translation and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateNewsletterLanguage('', 'en', {}), { message: 'newsletterId is required' });
  t.throws(() => t.context.client.updateNewsletterLanguage(8, '', {}), { message: 'language is required' });
  t.context.client.updateNewsletterLanguage(8, 'fr', { subject: 'Salut' });
  t.true(put.calledWith(`${API}/newsletters/8/language/fr`, { subject: 'Salut' }));
  t.context.client.updateNewsletterLanguage(8, 'fr');
  t.true(put.calledWith(`${API}/newsletters/8/language/fr`, {}));
});

test('#deleteNewsletterLanguage: deletes a translation and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => t.context.client.deleteNewsletterLanguage('', 'en'), { message: 'newsletterId is required' });
  t.throws(() => t.context.client.deleteNewsletterLanguage(8, ''), { message: 'language is required' });
  t.context.client.deleteNewsletterLanguage(8, 'fr');
  t.true(destroy.calledWith(`${API}/newsletters/8/language/fr`));
});

test('#getNewsletterTestGroups: lists test groups and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getNewsletterTestGroups(''), { message: 'newsletterId is required' });
  t.context.client.getNewsletterTestGroups(8);
  t.true(get.calledWith(`${API}/newsletters/8/test_groups`));
});

test('#createNewsletterTestGroup: posts to test_groups (no body) and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.createNewsletterTestGroup(''), { message: 'newsletterId is required' });
  t.context.client.createNewsletterTestGroup(8);
  t.true(post.calledWith(`${API}/newsletters/8/test_groups`));
});

test('#createNewsletterTestGroupLanguage: posts to test_group/{id}/language and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.createNewsletterTestGroupLanguage('', 2), { message: 'newsletterId is required' });
  t.throws(() => t.context.client.createNewsletterTestGroupLanguage(8, ''), { message: 'testGroupId is required' });
  const variation = { language: 'fr', subject: 'Bonjour', body: '<p>Bonjour</p>' };
  t.context.client.createNewsletterTestGroupLanguage(8, 2, variation);
  t.true(post.calledWith(`${API}/newsletters/8/test_group/2/language`, variation));
  t.context.client.createNewsletterTestGroupLanguage(8, 2);
  t.true(post.calledWith(`${API}/newsletters/8/test_group/2/language`, {}));
});

test('#getNewsletterTestGroupLanguage: gets a translation and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getNewsletterTestGroupLanguage('', 2, 'en'), { message: 'newsletterId is required' });
  t.throws(() => t.context.client.getNewsletterTestGroupLanguage(8, '', 'en'), { message: 'testGroupId is required' });
  t.throws(() => t.context.client.getNewsletterTestGroupLanguage(8, 2, ''), { message: 'language is required' });
  t.context.client.getNewsletterTestGroupLanguage(8, 2, 'en-US');
  t.true(get.calledWith(`${API}/newsletters/8/test_group/2/language/en-US`));
});

test('#updateNewsletterTestGroupLanguage: puts the translation and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateNewsletterTestGroupLanguage('', 2, 'en', {}), {
    message: 'newsletterId is required',
  });
  t.throws(() => t.context.client.updateNewsletterTestGroupLanguage(8, '', 'en', {}), {
    message: 'testGroupId is required',
  });
  t.throws(() => t.context.client.updateNewsletterTestGroupLanguage(8, 2, '', {}), { message: 'language is required' });
  t.context.client.updateNewsletterTestGroupLanguage(8, 2, 'fr', { subject: 'Salut' });
  t.true(put.calledWith(`${API}/newsletters/8/test_group/2/language/fr`, { subject: 'Salut' }));
  t.context.client.updateNewsletterTestGroupLanguage(8, 2, 'fr');
  t.true(put.calledWith(`${API}/newsletters/8/test_group/2/language/fr`, {}));
});

test('#deleteNewsletterTestGroupLanguage: deletes a translation and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => t.context.client.deleteNewsletterTestGroupLanguage('', 2, 'en'), {
    message: 'newsletterId is required',
  });
  t.throws(() => t.context.client.deleteNewsletterTestGroupLanguage(8, '', 'en'), {
    message: 'testGroupId is required',
  });
  t.throws(() => t.context.client.deleteNewsletterTestGroupLanguage(8, 2, ''), { message: 'language is required' });
  t.context.client.deleteNewsletterTestGroupLanguage(8, 2, 'fr');
  t.true(destroy.calledWith(`${API}/newsletters/8/test_group/2/language/fr`));
});

// Design Studio: folders

test('#listDesignStudioFolders: gets the folders endpoint with no query by default', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listDesignStudioFolders();
  t.true(get.calledWith(`${API}/design_studio/folders`));
});

test('#listDesignStudioFolders: forwards filters, sorting, and pagination', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listDesignStudioFolders({
    parentFolderId: 'folder-1',
    directDescendantsOnly: true,
    sortBy: 'name',
    sortOrder: 'desc',
    createdBefore: 200,
    createdAfter: 100,
    updatedBefore: 400,
    updatedAfter: 300,
    page: 2,
    limit: 50,
  });
  t.true(
    get.calledWith(
      `${API}/design_studio/folders?parent_folder_id=folder-1&direct_descendants_only=true&sort_by=name&sort_order=desc&created_before=200&created_after=100&updated_before=400&updated_after=300&page=2&limit=50`,
    ),
  );
});

test('#createDesignStudioFolder: posts the folder body and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.createDesignStudioFolder as any)(null), { message: 'folder is required' });
  t.throws(() => (t.context.client.createDesignStudioFolder as any)('nope'), { message: 'folder is required' });
  t.throws(() => (t.context.client.createDesignStudioFolder as any)({}), { message: 'folder.name is required' });
  t.context.client.createDesignStudioFolder({ name: 'Campaigns', parent_folder_id: null });
  t.true(post.calledWith(`${API}/design_studio/folders`, { name: 'Campaigns', parent_folder_id: null }));
});

test('#getDesignStudioFolder: gets a single folder and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getDesignStudioFolder(''), { message: 'folderId is required' });
  t.context.client.getDesignStudioFolder('folder-1');
  t.true(get.calledWith(`${API}/design_studio/folders/folder-1`));
});

test('#updateDesignStudioFolder: puts the updates and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateDesignStudioFolder('', { name: 'x' }), { message: 'folderId is required' });
  t.throws(() => (t.context.client.updateDesignStudioFolder as any)('folder-1', null), {
    message: 'updates is required',
  });
  t.context.client.updateDesignStudioFolder('folder-1', { name: 'Renamed', parent_folder_id: null });
  t.true(put.calledWith(`${API}/design_studio/folders/folder-1`, { name: 'Renamed', parent_folder_id: null }));
});

test('#deleteDesignStudioFolder: deletes a folder and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => t.context.client.deleteDesignStudioFolder(''), { message: 'folderId is required' });
  t.context.client.deleteDesignStudioFolder('folder-1');
  t.true(destroy.calledWith(`${API}/design_studio/folders/folder-1`));
});

// Design Studio: emails

test('#listDesignStudioEmails: gets the emails endpoint with no query by default', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listDesignStudioEmails();
  t.true(get.calledWith(`${API}/design_studio/emails`));
});

test('#listDesignStudioEmails: forwards base and email-specific filters', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listDesignStudioEmails({
    parentFolderId: 'folder-1',
    sortBy: 'updated',
    page: 3,
    limit: 25,
    isTemplate: 'true',
    hasTranslations: 'false',
    isLinked: 'any',
  });
  t.true(
    get.calledWith(
      `${API}/design_studio/emails?parent_folder_id=folder-1&sort_by=updated&page=3&limit=25&is_template=true&has_translations=false&is_linked=any`,
    ),
  );
});

test('#createDesignStudioEmail: posts the email body and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.createDesignStudioEmail as any)(null), { message: 'email is required' });
  t.throws(() => (t.context.client.createDesignStudioEmail as any)('nope'), { message: 'email is required' });
  t.throws(() => (t.context.client.createDesignStudioEmail as any)({}), { message: 'email.name is required' });
  const email = {
    name: 'Welcome',
    is_template: true,
    content: { subject: 'Hi', html: '<p>Hi</p>' },
    envelope: { recipient: '{{customer.email}}' },
    transformers: { css_inliner: { enabled: true } },
  };
  t.context.client.createDesignStudioEmail(email);
  t.true(post.calledWith(`${API}/design_studio/emails`, email));
});

test('#getDesignStudioEmail: gets a single email and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getDesignStudioEmail(''), { message: 'emailId is required' });
  t.context.client.getDesignStudioEmail('email-1');
  t.true(get.calledWith(`${API}/design_studio/emails/email-1`));
});

test('#updateDesignStudioEmail: puts the updates and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateDesignStudioEmail('', { name: 'x' }), { message: 'emailId is required' });
  t.throws(() => (t.context.client.updateDesignStudioEmail as any)('email-1', null), {
    message: 'updates is required',
  });
  t.context.client.updateDesignStudioEmail('email-1', { name: 'Renamed', parent_folder_id: null });
  t.true(put.calledWith(`${API}/design_studio/emails/email-1`, { name: 'Renamed', parent_folder_id: null }));
});

test('#deleteDesignStudioEmail: deletes an email and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => t.context.client.deleteDesignStudioEmail(''), { message: 'emailId is required' });
  t.context.client.deleteDesignStudioEmail('email-1');
  t.true(destroy.calledWith(`${API}/design_studio/emails/email-1`));
});

// Design Studio: email languages (translations)

test('#listDesignStudioEmailLanguages: gets the languages endpoint and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.listDesignStudioEmailLanguages(''), { message: 'emailId is required' });
  t.context.client.listDesignStudioEmailLanguages('email-1');
  t.true(get.calledWith(`${API}/design_studio/emails/email-1/languages`));
});

test('#createDesignStudioEmailLanguage: posts the translation body and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.createDesignStudioEmailLanguage as any)('', { language: 'fr' }), {
    message: 'emailId is required',
  });
  t.throws(() => (t.context.client.createDesignStudioEmailLanguage as any)('email-1', null), {
    message: 'translation is required',
  });
  t.throws(() => (t.context.client.createDesignStudioEmailLanguage as any)('email-1', {}), {
    message: 'translation.language is required',
  });
  const translation = { language: 'fr', content: { subject: 'Bonjour' } };
  t.context.client.createDesignStudioEmailLanguage('email-1', translation);
  t.true(post.calledWith(`${API}/design_studio/emails/email-1/languages`, translation));
});

test('#getDesignStudioEmailLanguage: gets a single translation and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getDesignStudioEmailLanguage('', 'fr'), { message: 'emailId is required' });
  t.throws(() => t.context.client.getDesignStudioEmailLanguage('email-1', ''), { message: 'language is required' });
  t.context.client.getDesignStudioEmailLanguage('email-1', 'fr');
  t.true(get.calledWith(`${API}/design_studio/emails/email-1/languages/fr`));
});

test('#updateDesignStudioEmailLanguage: puts the updates and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateDesignStudioEmailLanguage('', 'fr', { content: {} }), {
    message: 'emailId is required',
  });
  t.throws(() => t.context.client.updateDesignStudioEmailLanguage('email-1', '', { content: {} }), {
    message: 'language is required',
  });
  t.throws(() => (t.context.client.updateDesignStudioEmailLanguage as any)('email-1', 'fr', null), {
    message: 'updates is required',
  });
  const updates = { content: { subject: 'Salut' } };
  t.context.client.updateDesignStudioEmailLanguage('email-1', 'fr', updates);
  t.true(put.calledWith(`${API}/design_studio/emails/email-1/languages/fr`, updates));
});

test('#deleteDesignStudioEmailLanguage: deletes a translation and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => t.context.client.deleteDesignStudioEmailLanguage('', 'fr'), { message: 'emailId is required' });
  t.throws(() => t.context.client.deleteDesignStudioEmailLanguage('email-1', ''), { message: 'language is required' });
  t.context.client.deleteDesignStudioEmailLanguage('email-1', 'fr');
  t.true(destroy.calledWith(`${API}/design_studio/emails/email-1/languages/fr`));
});

// Design Studio: components

test('#listDesignStudioComponents: gets the components endpoint with no query by default', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listDesignStudioComponents();
  t.true(get.calledWith(`${API}/design_studio/components`));
});

test('#listDesignStudioComponents: forwards base filters plus tag', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listDesignStudioComponents({ parentFolderId: 'folder-1', sortBy: 'name', limit: 10, tag: 'header' });
  t.true(get.calledWith(`${API}/design_studio/components?parent_folder_id=folder-1&sort_by=name&limit=10&tag=header`));
});

test('#createDesignStudioComponent: posts the component body and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.createDesignStudioComponent as any)(null), { message: 'component is required' });
  t.throws(() => (t.context.client.createDesignStudioComponent as any)({ tag: 'header' }), {
    message: 'component.name is required',
  });
  t.throws(() => (t.context.client.createDesignStudioComponent as any)({ name: 'Header' }), {
    message: 'component.tag is required',
  });
  const component = { name: 'Header', tag: 'header', content: '<div></div>' };
  t.context.client.createDesignStudioComponent(component);
  t.true(post.calledWith(`${API}/design_studio/components`, component));
});

test('#getDesignStudioComponent: gets a single component and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getDesignStudioComponent(''), { message: 'componentId is required' });
  t.context.client.getDesignStudioComponent('comp-1');
  t.true(get.calledWith(`${API}/design_studio/components/comp-1`));
});

test('#updateDesignStudioComponent: puts the updates and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateDesignStudioComponent('', { name: 'x' }), {
    message: 'componentId is required',
  });
  t.throws(() => (t.context.client.updateDesignStudioComponent as any)('comp-1', null), {
    message: 'updates is required',
  });
  t.context.client.updateDesignStudioComponent('comp-1', { tag: 'footer', parent_folder_id: null });
  t.true(put.calledWith(`${API}/design_studio/components/comp-1`, { tag: 'footer', parent_folder_id: null }));
});

test('#deleteDesignStudioComponent: deletes a component and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => t.context.client.deleteDesignStudioComponent(''), { message: 'componentId is required' });
  t.context.client.deleteDesignStudioComponent('comp-1');
  t.true(destroy.calledWith(`${API}/design_studio/components/comp-1`));
});

// Assets: files

test('#listAssets: gets the assets endpoint with no query by default', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listAssets();
  t.true(get.calledWith(`${API}/assets`));
});

test('#listAssets: forwards folder filter and pagination', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listAssets({ parentFolderId: 5, directDescendantsOnly: true, page: 2, limit: 50 });
  t.true(get.calledWith(`${API}/assets?parent_folder_id=5&direct_descendants_only=true&page=2&limit=50`));
});

test('#createAsset: uploads a multipart form with all fields', (t) => {
  const postForm = sinon.stub(t.context.client.request, 'postForm');
  t.throws(() => (t.context.client.createAsset as any)(null), { message: 'file is required' });
  t.throws(() => (t.context.client.createAsset as any)({ filename: 'a.png' }), { message: 'file.data is required' });
  t.throws(() => (t.context.client.createAsset as any)({ data: Buffer.from('x') }), {
    message: 'file.filename is required',
  });

  t.context.client.createAsset({
    data: Buffer.from('hello'),
    filename: 'hello.png',
    contentType: 'image/png',
    name: 'Hello',
    parentFolderId: 7,
  });

  t.true(postForm.calledOnce);
  const [uri, form] = postForm.getCall(0).args as [string, FormData];
  t.is(uri, `${API}/assets/files`);
  const filePart = form.get('file') as any;
  t.is(filePart.type, 'image/png');
  t.is(filePart.name, 'hello.png');
  t.is(form.get('name'), 'Hello');
  t.is(form.get('parent_folder_id'), '7');
});

test('#createAsset: derives the content type from the filename when unset', (t) => {
  const postForm = sinon.stub(t.context.client.request, 'postForm');
  t.context.client.createAsset({ data: Buffer.from('hello'), filename: 'hello.PNG' });

  const form = postForm.getCall(0).args[1] as FormData;
  const filePart = form.get('file') as any;
  // Derived from the (case-insensitive) extension, so the wire part is not application/octet-stream.
  t.is(filePart.type, 'image/png');
  t.is(form.get('name'), null);
  t.is(form.get('parent_folder_id'), null);
});

test('#createAsset: treats an empty contentType as absent and derives from the filename', (t) => {
  const postForm = sinon.stub(t.context.client.request, 'postForm');
  t.context.client.createAsset({ data: Buffer.from('hello'), filename: 'hello.png', contentType: '' });

  const filePart = (postForm.getCall(0).args[1] as FormData).get('file') as any;
  t.is(filePart.type, 'image/png');
});

test('#createAsset: preserves the type of a Blob passed as data when nothing else resolves', (t) => {
  const postForm = sinon.stub(t.context.client.request, 'postForm');
  t.context.client.createAsset({ data: new Blob([Buffer.from('hello')], { type: 'image/gif' }), filename: 'noext' });

  const filePart = (postForm.getCall(0).args[1] as FormData).get('file') as any;
  t.is(filePart.type, 'image/gif');
});

test('#createAsset: leaves the content type unset for an unrecognized extension', (t) => {
  const postForm = sinon.stub(t.context.client.request, 'postForm');
  t.context.client.createAsset({ data: Buffer.from('hello'), filename: 'notes' });

  const filePart = (postForm.getCall(0).args[1] as FormData).get('file') as any;
  t.is(filePart.type, '');
});

test('#getAsset: gets a single asset and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getAsset(''), { message: 'assetId is required' });
  t.context.client.getAsset(3);
  t.true(get.calledWith(`${API}/assets/files/3`));
});

test('#updateAsset: puts the updates and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateAsset('', { name: 'x' }), { message: 'assetId is required' });
  t.throws(() => (t.context.client.updateAsset as any)(3, null), { message: 'updates is required' });
  t.context.client.updateAsset(3, { name: 'Renamed', parent_folder_id: null });
  t.true(put.calledWith(`${API}/assets/files/3`, { name: 'Renamed', parent_folder_id: null }));
});

test('#deleteAsset: deletes an asset and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => t.context.client.deleteAsset(''), { message: 'assetId is required' });
  t.context.client.deleteAsset(3);
  t.true(destroy.calledWith(`${API}/assets/files/3`));
});

// Assets: folders

test('#listAssetFolders: gets the folders endpoint with no query by default', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listAssetFolders();
  t.true(get.calledWith(`${API}/assets/folders`));
});

test('#listAssetFolders: forwards folder filter and pagination', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listAssetFolders({ parentFolderId: 5, limit: 10 });
  t.true(get.calledWith(`${API}/assets/folders?parent_folder_id=5&limit=10`));
});

test('#createAssetFolder: posts the folder body and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.createAssetFolder as any)(null), { message: 'folder is required' });
  t.throws(() => (t.context.client.createAssetFolder as any)({}), { message: 'folder.name is required' });
  t.context.client.createAssetFolder({ name: 'Images', parent_folder_id: 2 });
  t.true(post.calledWith(`${API}/assets/folders`, { name: 'Images', parent_folder_id: 2 }));
});

test('#getAssetFolder: gets a single folder and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getAssetFolder(''), { message: 'folderId is required' });
  t.context.client.getAssetFolder(2);
  t.true(get.calledWith(`${API}/assets/folders/2`));
});

test('#updateAssetFolder: puts the updates and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateAssetFolder('', { name: 'x' }), { message: 'folderId is required' });
  t.throws(() => (t.context.client.updateAssetFolder as any)(2, null), { message: 'updates is required' });
  t.context.client.updateAssetFolder(2, { name: 'Renamed', parent_folder_id: null });
  t.true(put.calledWith(`${API}/assets/folders/2`, { name: 'Renamed', parent_folder_id: null }));
});

test('#deleteAssetFolder: deletes a folder and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => t.context.client.deleteAssetFolder(''), { message: 'folderId is required' });
  t.context.client.deleteAssetFolder(2);
  t.true(destroy.calledWith(`${API}/assets/folders/2`));
});

// Collections

test('#listCollections: gets the collections endpoint', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listCollections();
  t.true(get.calledWith(`${API}/collections`));
});

test('#createCollection: posts the collection body and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.createCollection as any)(null), { message: 'collection is required' });
  t.throws(() => (t.context.client.createCollection as any)('nope'), { message: 'collection is required' });
  t.throws(() => (t.context.client.createCollection as any)({}), { message: 'collection.name is required' });
  const collection = { name: 'Plans', data: [{ tier: 'pro', price: 20 }] };
  t.context.client.createCollection(collection);
  t.true(post.calledWith(`${API}/collections`, collection));
});

test('#getCollection: gets a single collection and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCollection(''), { message: 'collectionId is required' });
  t.context.client.getCollection(9);
  t.true(get.calledWith(`${API}/collections/9`));
});

test('#updateCollection: puts the updates and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateCollection('', { name: 'x' }), { message: 'collectionId is required' });
  t.throws(() => (t.context.client.updateCollection as any)(9, null), { message: 'updates is required' });
  t.context.client.updateCollection(9, { name: 'Renamed', url: 'https://example.com/data.csv' });
  t.true(put.calledWith(`${API}/collections/9`, { name: 'Renamed', url: 'https://example.com/data.csv' }));
});

test('#deleteCollection: deletes a collection and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => t.context.client.deleteCollection(''), { message: 'collectionId is required' });
  t.context.client.deleteCollection(9);
  t.true(destroy.calledWith(`${API}/collections/9`));
});

test('#getCollectionContent: gets the content endpoint and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCollectionContent(''), { message: 'collectionId is required' });
  t.context.client.getCollectionContent(9);
  t.true(get.calledWith(`${API}/collections/9/content`));
});

test('#updateCollectionContent: puts the raw row array and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateCollectionContent('', [{ a: 1 }]), { message: 'collectionId is required' });
  t.throws(() => (t.context.client.updateCollectionContent as any)(9, { a: 1 }), { message: 'content is required' });
  const rows = [{ tier: 'pro' }, { tier: 'free' }];
  t.context.client.updateCollectionContent(9, rows);
  t.true(put.calledWith(`${API}/collections/9/content`, rows));
});

test('#getCollectionContent: reads rows by key or a page with options', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getCollectionContent(9, {});
  t.true(get.calledWith(`${API}/collections/9/content`));
  t.context.client.getCollectionContent(9, { keys: ['A-100', 'B,200', ''] });
  t.true(get.calledWith(`${API}/collections/9/content?keys=A-100&keys=B%2C200`));
  t.context.client.getCollectionContent(9, { cursor: 'c1', limit: 50 });
  t.true(get.calledWith(`${API}/collections/9/content?cursor=c1&limit=50`));
  t.context.client.getCollectionContent(9, { keys: ['A-100'], limit: 50 });
  t.true(get.calledWith(`${API}/collections/9/content?keys=A-100&limit=50`));
});

test('#getCollectionContent: rejects a keys list with no keys instead of reading every row', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCollectionContent(9, { keys: [] }), { message: 'keys is required' });
  t.throws(() => t.context.client.getCollectionContent(9, { keys: [''], limit: 50 }), { message: 'keys is required' });
  t.false(get.called);
});

test('#getCollectionRows: reads every row of a multi-row collection, one per line', async (t) => {
  const getText = sinon
    .stub(t.context.client.request, 'getText')
    .resolves('{"sku":"A-100","price":20}\n{"sku":"A-101","price":0}\n{"sku":"A,102","note":"two\\nlines"}\n');
  t.throws(() => t.context.client.getCollectionRows(''), { message: 'collectionId is required' });

  const rows = await t.context.client.getCollectionRows(9);

  t.true(getText.calledOnceWith(`${API}/collections/9/content`));
  t.deepEqual(
    [...rows],
    [
      { sku: 'A-100', price: 20 },
      { sku: 'A-101', price: 0 },
      { sku: 'A,102', note: 'two\nlines' },
    ],
  );
  t.is(rows.next_cursor, undefined);
});

test('#getCollectionRows: reads an empty collection as no rows', async (t) => {
  const getText = sinon.stub(t.context.client.request, 'getText');
  getText.onCall(0).resolves('');
  getText.onCall(1).resolves('null');

  t.deepEqual([...(await t.context.client.getCollectionRows(9))], []);
  t.deepEqual([...(await t.context.client.getCollectionRows(9))], []);
});

test('#getCollectionRows: names the line it cannot parse', async (t) => {
  sinon.stub(t.context.client.request, 'getText').resolves('{"sku":"A-100"}\n{"sku":\n');

  await t.throwsAsync(() => t.context.client.getCollectionRows(9), {
    message: /^Unable to parse collection row on line 2\./,
  });
});

test('#getCollectionRows: reads a page with its next cursor, and rows by key', async (t) => {
  const getText = sinon.stub(t.context.client.request, 'getText');
  getText.onCall(0).resolves('{"rows":[{"sku":"A-100"},{"sku":"A-101"}],"next_cursor":"MS40NTg3"}\n');
  getText.onCall(1).resolves('{"rows":[{"sku":"A-102"}]}\n');
  getText.onCall(2).resolves('{"rows":[{"sku":"B,200"}]}\n');

  const first = await t.context.client.getCollectionRows(9, { limit: 2 });
  t.true(getText.getCall(0).calledWith(`${API}/collections/9/content?limit=2`));
  t.deepEqual([...first], [{ sku: 'A-100' }, { sku: 'A-101' }]);
  t.is(first.next_cursor, 'MS40NTg3');

  const last = await t.context.client.getCollectionRows(9, { cursor: first.next_cursor, limit: 2 });
  t.true(getText.getCall(1).calledWith(`${API}/collections/9/content?cursor=MS40NTg3&limit=2`));
  t.deepEqual([...last], [{ sku: 'A-102' }]);
  t.is(last.next_cursor, undefined);

  const byKey = await t.context.client.getCollectionRows(9, { keys: ['B,200', ''] });
  t.true(getText.getCall(2).calledWith(`${API}/collections/9/content?keys=B%2C200`));
  t.deepEqual([...byKey], [{ sku: 'B,200' }]);
});

test('#getCollectionRows: reads a page reply with no rows as no rows', async (t) => {
  const getText = sinon.stub(t.context.client.request, 'getText');
  getText.onCall(0).resolves('{"rows":[]}');
  getText.onCall(1).resolves('{}');
  getText.onCall(2).resolves('null');

  for (let call = 0; call < 3; call++) {
    const rows = await t.context.client.getCollectionRows(9, { keys: ['missing'] });
    t.deepEqual([...rows], []);
    t.is(rows.next_cursor, undefined);
  }
});

test('#getCollectionRows: rejects a page reply that is not JSON', async (t) => {
  sinon.stub(t.context.client.request, 'getText').resolves('<html>bad gateway</html>');

  await t.throwsAsync(() => t.context.client.getCollectionRows(9, { limit: 2 }), { message: /^Unable to parse JSON/ });
});

test('#getCollectionRows: rejects a keys list with no keys instead of reading every row', (t) => {
  const getText = sinon.stub(t.context.client.request, 'getText');
  t.throws(() => t.context.client.getCollectionRows(9, { keys: [] }), { message: 'keys is required' });
  t.false(getText.called);
});

test('#getCollectionWrite: gets a write by id and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCollectionWrite('', 'w1'), { message: 'collectionId is required' });
  t.throws(() => t.context.client.getCollectionWrite(9, ''), { message: 'writeId is required' });
  t.context.client.getCollectionWrite(9, '01JD8X4Q6R2W7N3K5M9P1T0VZC');
  t.true(get.calledWith(`${API}/collections/9/writes/01JD8X4Q6R2W7N3K5M9P1T0VZC`));
});

test('#getCollectionSync: gets the sync and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCollectionSync(''), { message: 'collectionId is required' });
  t.context.client.getCollectionSync(9);
  t.true(get.calledWith(`${API}/collections/9/sync`));
});

test('#getCollectionSyncRejects: paginates with cursor and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCollectionSyncRejects(''), { message: 'collectionId is required' });
  t.context.client.getCollectionSyncRejects(9);
  t.true(get.calledWith(`${API}/collections/9/sync/rejects`));
  t.context.client.getCollectionSyncRejects(9, { cursor: 'c1', limit: 10 });
  t.true(get.calledWith(`${API}/collections/9/sync/rejects?cursor=c1&limit=10`));
});

test('#listCollectionSources: gets the sources endpoint', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listCollectionSources();
  t.true(get.calledWith(`${API}/collections/sources`));
});

test('#getCollectionSource: gets a source by id and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getCollectionSource(''), { message: 'sourceId is required' });
  t.context.client.getCollectionSource('src_1');
  t.true(get.calledWith(`${API}/collections/sources/src_1`));
});

test('#createCollection: sends key_field and delete_field only when set', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.context.client.createCollection({ name: 'Plans', data: [{ sku: 'A-100' }] });
  t.is(JSON.stringify(post.firstCall.args[1]), '{"name":"Plans","data":[{"sku":"A-100"}]}');
  t.context.client.createCollection({
    name: 'Plans',
    url: 'https://example.com/rows.csv',
    key_field: 'sku',
    delete_field: 'deleted',
  });
  t.true(
    post.secondCall.calledWith(`${API}/collections`, {
      name: 'Plans',
      url: 'https://example.com/rows.csv',
      key_field: 'sku',
      delete_field: 'deleted',
    }),
  );
});

test('#updateCollection: sends key_field and delete_field only when set', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.context.client.updateCollection(9, { name: 'Renamed' });
  t.is(JSON.stringify(put.firstCall.args[1]), '{"name":"Renamed"}');
  t.context.client.updateCollection(9, { key_field: 'sku', delete_field: '' });
  t.true(put.secondCall.calledWith(`${API}/collections/9`, { key_field: 'sku', delete_field: '' }));
});

test('#submitCollectionWrite: posts the write and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.submitCollectionWrite('', { data: [] }), { message: 'collectionId is required' });
  t.throws(() => (t.context.client.submitCollectionWrite as any)(9, null), { message: 'write is required' });
  t.throws(() => (t.context.client.submitCollectionWrite as any)(9, 'nope'), { message: 'write is required' });
  const rows = {
    data: [
      { sku: 'A-100', price: 21 },
      { sku: 'A-101', deleted: true },
    ],
  };
  t.context.client.submitCollectionWrite(9, rows);
  t.true(post.calledWith(`${API}/collections/9/writes`, rows));
  const file = { source_id: 'src_1', path: 'daily/products.csv' };
  t.context.client.submitCollectionWrite(9, file);
  t.true(post.calledWith(`${API}/collections/9/writes`, file));
});

test('#setCollectionSync: puts the sync and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.setCollectionSync('', { source_id: 'src_1' }), {
    message: 'collectionId is required',
  });
  t.throws(() => (t.context.client.setCollectionSync as any)(9, null), { message: 'sync is required' });
  t.throws(() => (t.context.client.setCollectionSync as any)(9, {}), { message: 'sync.source_id is required' });
  const sync = { source_id: 'src_1', prefix: 'daily/', poll_hours: 6 };
  t.context.client.setCollectionSync(9, sync);
  t.true(put.calledWith(`${API}/collections/9/sync`, sync));
});

test('#pollCollectionSync: posts to the poll endpoint and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.pollCollectionSync(''), { message: 'collectionId is required' });
  t.context.client.pollCollectionSync(9);
  t.true(post.calledWith(`${API}/collections/9/sync/poll`));
});

test('#deleteCollectionSync: deletes the sync and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => t.context.client.deleteCollectionSync(''), { message: 'collectionId is required' });
  t.context.client.deleteCollectionSync(9);
  t.true(destroy.calledWith(`${API}/collections/9/sync`));
});

test('#createCollectionSource: posts the source and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.createCollectionSource as any)(null), { message: 'source is required' });
  t.throws(() => (t.context.client.createCollectionSource as any)({ provider: 's3' }), {
    message: 'source.name is required',
  });
  const source = {
    name: 'exports',
    provider: 's3' as const,
    bucket: 'acme-exports',
    prefix: 'imports',
    region: 'us-east-1',
    credentials: { access_key_id: 'AKID', secret_access_key: 'SECRET' },
  };
  t.context.client.createCollectionSource(source);
  t.true(post.calledWith(`${API}/collections/sources`, source));
});

test('#checkCollectionSource: posts to the check endpoint and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.checkCollectionSource(''), { message: 'sourceId is required' });
  t.context.client.checkCollectionSource('src_1');
  t.true(post.calledWith(`${API}/collections/sources/src_1/check`));
});

test('#deleteCollectionSource: deletes the source and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => t.context.client.deleteCollectionSource(''), { message: 'sourceId is required' });
  t.context.client.deleteCollectionSource('src_1');
  t.true(destroy.calledWith(`${API}/collections/sources/src_1`));
});

// Deliverability: ESP suppressions

test('#searchSuppression: gets the search endpoint and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.searchSuppression(''), { message: 'email is required' });
  t.context.client.searchSuppression('user+tag@example.com');
  t.true(get.calledWith(`${API}/esp/search_suppression/user%2Btag%40example.com`));
});

test('#getSuppressions: gets the category endpoint with filters and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => (t.context.client.getSuppressions as any)(''), { message: 'suppressionType is required' });
  t.context.client.getSuppressions('bounces');
  t.true(get.calledWith(`${API}/esp/suppression/bounces`));
  t.context.client.getSuppressions('spam_reports', { limit: 50, offset: 100, email: 'a@b.com', domain: 'b.com' });
  t.true(get.calledWith(`${API}/esp/suppression/spam_reports?limit=50&offset=100&email=a%40b.com&domain=b.com`));
});

test('#getDomainSuppressions: gets the domain endpoint with cursor and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => (t.context.client.getDomainSuppressions as any)('', 'bounces'), { message: 'domainName is required' });
  t.throws(() => (t.context.client.getDomainSuppressions as any)('b.com', ''), {
    message: 'suppressionType is required',
  });
  t.context.client.getDomainSuppressions('mail.example.com', 'bounces', { limit: 10, start: 'abc' });
  t.true(get.calledWith(`${API}/esp/domains/mail.example.com/suppression/bounces?limit=10&start=abc`));
});

test('#createSuppression: posts to the suppression endpoint and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.createSuppression as any)('', 'a@b.com'), {
    message: 'suppressionType is required',
  });
  t.throws(() => t.context.client.createSuppression('bounces', ''), { message: 'email is required' });
  t.context.client.createSuppression('bounces', 'a@b.com');
  t.true(post.calledWith(`${API}/esp/suppression/bounces/a%40b.com`));
});

test('#deleteSuppression: deletes the suppression and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => (t.context.client.deleteSuppression as any)('', 'a@b.com'), {
    message: 'suppressionType is required',
  });
  t.throws(() => t.context.client.deleteSuppression('bounces', ''), { message: 'email is required' });
  t.context.client.deleteSuppression('bounces', 'a@b.com');
  t.true(destroy.calledWith(`${API}/esp/suppression/bounces/a%40b.com`));
});

// Deliverability: reporting webhooks

test('#listReportingWebhooks: gets the reporting webhooks endpoint', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listReportingWebhooks();
  t.true(get.calledWith(`${API}/reporting_webhooks`));
});

test('#createReportingWebhook: posts the webhook body and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.createReportingWebhook as any)(null), { message: 'webhook is required' });
  t.throws(() => (t.context.client.createReportingWebhook as any)({ events: ['sent'] }), {
    message: 'webhook.endpoint is required',
  });
  const webhook = { endpoint: 'https://example.com/hook', events: ['sent', 'delivered'], name: 'Prod' };
  t.context.client.createReportingWebhook(webhook);
  t.true(post.calledWith(`${API}/reporting_webhooks`, webhook));
});

test('#getReportingWebhook: gets a single webhook and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getReportingWebhook(''), { message: 'webhookId is required' });
  t.context.client.getReportingWebhook(4);
  t.true(get.calledWith(`${API}/reporting_webhooks/4`));
});

test('#updateReportingWebhook: puts the updates and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => t.context.client.updateReportingWebhook('', { disabled: true }), { message: 'webhookId is required' });
  t.throws(() => (t.context.client.updateReportingWebhook as any)(4, null), { message: 'updates is required' });
  t.context.client.updateReportingWebhook(4, { disabled: true, events: ['sent'] });
  t.true(put.calledWith(`${API}/reporting_webhooks/4`, { disabled: true, events: ['sent'] }));
});

test('#deleteReportingWebhook: deletes a webhook and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => t.context.client.deleteReportingWebhook(''), { message: 'webhookId is required' });
  t.context.client.deleteReportingWebhook(4);
  t.true(destroy.calledWith(`${API}/reporting_webhooks/4`));
});

// Snippets

test('#getSnippets: gets the snippets endpoint', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getSnippets();
  t.true(get.calledWith(`${API}/snippets`));
});

test('#createSnippet: posts the snippet body and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.createSnippet as any)(null), { message: 'snippet is required' });
  t.throws(() => (t.context.client.createSnippet as any)({ value: 'v' }), { message: 'snippet.name is required' });
  t.throws(() => (t.context.client.createSnippet as any)({ name: 'n' }), { message: 'snippet.value is required' });
  const snippet = { name: 'footer', value: '<p>© 2026</p>' };
  t.context.client.createSnippet(snippet);
  t.true(post.calledWith(`${API}/snippets`, snippet));
});

test('#updateSnippet: puts the snippet body (upsert) and validates', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.throws(() => (t.context.client.updateSnippet as any)(null), { message: 'snippet is required' });
  t.throws(() => (t.context.client.updateSnippet as any)({ value: 'v' }), { message: 'snippet.name is required' });
  t.throws(() => (t.context.client.updateSnippet as any)({ name: 'n' }), { message: 'snippet.value is required' });
  const snippet = { name: 'footer', value: '<p>updated</p>' };
  t.context.client.updateSnippet(snippet);
  t.true(put.calledWith(`${API}/snippets`, snippet));
});

test('#deleteSnippet: deletes a snippet by name and validates', (t) => {
  const destroy = sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => t.context.client.deleteSnippet(''), { message: 'name is required' });
  t.context.client.deleteSnippet('foo bar');
  t.true(destroy.calledWith(`${API}/snippets/foo%20bar`));
});

// Sender identities

test('#getSenderIdentities: gets the endpoint with sort/pagination/hidden', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getSenderIdentities();
  t.true(get.calledWith(`${API}/sender_identities`));
  t.context.client.getSenderIdentities({ start: 'cur', limit: 10, sort: 'desc', hidden: false });
  t.true(get.calledWith(`${API}/sender_identities?start=cur&limit=10&sort=desc&hidden=false`));
});

test('#getSenderIdentity: gets a single identity and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getSenderIdentity(''), { message: 'senderId is required' });
  t.context.client.getSenderIdentity(12);
  t.true(get.calledWith(`${API}/sender_identities/12`));
});

test('#getSenderIdentityUsedBy: gets the used_by endpoint and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getSenderIdentityUsedBy(''), { message: 'senderId is required' });
  t.context.client.getSenderIdentityUsedBy(12);
  t.true(get.calledWith(`${API}/sender_identities/12/used_by`));
});

// Messages

test('#getMessages: gets the messages endpoint with no query by default', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getMessages();
  t.true(get.calledWith(`${API}/messages`));
});

test('#getMessages: forwards filters and pagination', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getMessages({
    start: 'cur',
    limit: 20,
    drafts: false,
    metric: 'delivered',
    type: 'email',
    campaign_id: 3,
    action_id: 4,
    newsletter_id: 5,
    transactional_id: 6,
    trigger_id: 7,
    template_id: 8,
    content_id: 9,
    start_ts: 100,
    end_ts: 200,
    associations: true,
    get_tracked_responses: true,
  });
  t.true(
    get.calledWith(
      `${API}/messages?start=cur&limit=20&drafts=false&metric=delivered&type=email&campaign_id=3&action_id=4&newsletter_id=5&transactional_id=6&trigger_id=7&template_id=8&content_id=9&start_ts=100&end_ts=200&associations=true&get_tracked_responses=true`,
    ),
  );
});

test('#getMessages and campaign/broadcast metrics and messages: send web_push and live_notification as given', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  for (const type of ['web_push', 'live_notification'] as const) {
    get.resetHistory();
    t.context.client.getMessages({ type });
    t.true(get.calledOnceWithExactly(`${API}/messages?type=${type}`));

    get.resetHistory();
    t.context.client.getCampaignMetrics(9, { type, res: 'days' });
    t.true(get.calledOnceWithExactly(`${API}/campaigns/9/metrics?type=${type}&res=days`));

    get.resetHistory();
    t.context.client.getCampaignMessages(9, { type });
    t.true(get.calledOnceWithExactly(`${API}/campaigns/9/messages?type=${type}`));

    get.resetHistory();
    t.context.client.getBroadcastMetrics(4, { type });
    t.true(get.calledOnceWithExactly(`${API}/broadcasts/4/metrics?type=${type}`));

    get.resetHistory();
    t.context.client.getBroadcastMessages(4, { type });
    t.true(get.calledOnceWithExactly(`${API}/broadcasts/4/messages?type=${type}`));
  }
});

test('#getMessage: gets a single message with expansions and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getMessage(''), { message: 'messageId is required' });
  t.context.client.getMessage('abc-123');
  t.true(get.calledWith(`${API}/messages/abc-123`));
  t.context.client.getMessage('abc-123', { archived_message: true, associations: true });
  t.true(get.calledWith(`${API}/messages/abc-123?archived_message=true&associations=true`));
});

test('#getArchivedMessage: gets the archived_message endpoint and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getArchivedMessage(''), { message: 'messageId is required' });
  t.context.client.getArchivedMessage('abc-123');
  t.true(get.calledWith(`${API}/messages/abc-123/archived_message`));
});

// Imports

test('#createImport: posts the wrapped import body and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.createImport as any)(null), { message: 'importData is required' });
  t.throws(() => (t.context.client.createImport as any)({ type: 'people' }), {
    message: 'importData.data_file_url is required',
  });
  t.throws(() => (t.context.client.createImport as any)({ data_file_url: 'https://x/f.csv' }), {
    message: 'importData.type is required',
  });
  const imp = {
    data_file_url: 'https://example.com/people.csv',
    type: 'people' as const,
    identifier: 'email' as const,
    name: 'Q3 signups',
  };
  t.context.client.createImport(imp);
  t.true(post.calledWith(`${API}/imports`, { import: imp }));
});

test('#createImport: throws before sending when name is missing or empty', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const base = {
    data_file_url: 'https://example.com/people.csv',
    type: 'people' as const,
    identifier: 'email' as const,
  };

  for (const imp of [base, { ...base, name: '' }, { ...base, name: null as unknown as string }]) {
    const error = t.throws(() => t.context.client.createImport(imp), { instanceOf: MissingParamError });
    t.is(error?.message, 'name is required');
  }
  t.false(post.called);
});

test('#createImport: sends a valid import body exactly as given', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const imp: ImportInput = {
    data_file_url: 'https://example.com/people.csv',
    type: 'people',
    identifier: 'email',
    name: 'Q3 signups',
    data_to_process: 'all',
  };
  const spaces: ImportInput = { data_file_url: 'https://example.com/people.csv', type: 'people', name: ' ' };

  t.context.client.createImport(imp);
  t.context.client.createImport(spaces);

  t.is(post.callCount, 2);
  t.is(post.firstCall.args[0], `${API}/imports`);
  t.is((post.firstCall.args[1] as { import: ImportInput }).import, imp);
  t.is(
    JSON.stringify(post.firstCall.args[1]),
    '{"import":{"data_file_url":"https://example.com/people.csv","type":"people","identifier":"email","name":"Q3 signups","data_to_process":"all"}}',
  );
  t.is((post.secondCall.args[1] as { import: ImportInput }).import, spaces);
});

test('#createImport: posts a device import', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const imp = {
    data_file_url: 'https://example.com/devices.csv',
    type: 'device' as const,
    identifier: 'id' as const,
    name: 'Push tokens from our old provider',
  };
  t.context.client.createImport(imp);
  t.true(post.calledWith(`${API}/imports`, { import: imp }));
});

test('#createImport: posts a geoset import', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const imp: ImportInput = {
    data_file_url: 'https://example.com/fences.geojson',
    type: 'geoset',
    geoset_id: '12',
    geoset_mode: 'replace',
    name: 'Store fences',
  };
  t.context.client.createImport(imp);
  t.true(post.calledWith(`${API}/imports`, { import: imp }));

  const merge: ImportInput = {
    data_file_url: 'https://example.com/fences.csv',
    type: 'geoset',
    geoset_id: '12',
    geoset_mode: 'merge',
  };
  const other: ImportInput = {
    data_file_url: 'https://example.com/fences.csv',
    type: 'geoset',
    geoset_id: '12',
    // @ts-expect-error geoset_mode is merge or replace
    geoset_mode: 'add',
  };
  t.is(merge.geoset_mode, 'merge');
  t.is(other.geoset_mode as string, 'add');
});

test('#getImport: gets a single import and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getImport(''), { message: 'importId is required' });
  t.context.client.getImport(15);
  t.true(get.calledWith(`${API}/imports/15`));
});

// Data index

test('#batchUpdateAttributes: posts the wrapped attributes and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.batchUpdateAttributes as any)(null), { message: 'attributes is required' });
  t.throws(() => t.context.client.batchUpdateAttributes([]), { message: 'attributes is required' });
  const attributes = [{ name: 'plan', description: 'Subscription plan' }];
  t.context.client.batchUpdateAttributes(attributes);
  t.true(post.calledWith(`${API}/data_index/attributes`, { attributes }));
});

test('#batchUpdateEvents: posts the wrapped events and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.batchUpdateEvents as any)(null), { message: 'events is required' });
  t.throws(() => t.context.client.batchUpdateEvents([]), { message: 'events is required' });
  const events = [{ name: 'purchase', description: 'Completed a purchase' }];
  t.context.client.batchUpdateEvents(events);
  t.true(post.calledWith(`${API}/data_index/events`, { events }));
});

// Misc

test('#listWorkspaces: gets the workspaces endpoint', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listWorkspaces();
  t.true(get.calledWith(`${API}/workspaces`));
});

test('#getIpAddresses: gets the ip_addresses endpoint', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.getIpAddresses();
  t.true(get.calledWith(`${API}/info/ip_addresses`));
});

// Audit logs

test('#listAuditLogs: gets the audit_logs endpoint with no query by default', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listAuditLogs();
  t.true(get.calledWith(`${API}/audit_logs`));
});

test('#listAuditLogs: forwards filters and pagination', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listAuditLogs({
    limit: 50,
    sort_order: 'asc',
    cursor: 1234,
    user_id: 7,
    service_account_id: 8,
    ip_addr: '10.0.',
    start_time: '2026-11-01T00:00:00Z',
    end_time: '2026-11-30T23:59:59Z',
    object_type: 'CampaignAction',
    object_id: '42',
    action: 'updated',
    attribute_name: 'name',
    campaign_id: 3,
  });
  t.true(
    get.calledWith(
      `${API}/audit_logs?limit=50&sort_order=asc&cursor=1234&user_id=7&service_account_id=8&ip_addr=10.0.` +
        '&start_time=2026-11-01T00%3A00%3A00Z&end_time=2026-11-30T23%3A59%3A59Z&object_type=CampaignAction' +
        '&object_id=42&action=updated&attribute_name=name&campaign_id=3',
    ),
  );
});

test('#listAuditLogs: forwards campaign_type', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listAuditLogs({ object_type: 'Campaign', campaign_type: 'triggered_broadcast' });
  t.true(get.calledWith(`${API}/audit_logs?object_type=Campaign&campaign_type=triggered_broadcast`));
});

test('#getAuditLog: gets a single entry and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getAuditLog(''), { message: 'auditLogId is required' });
  t.context.client.getAuditLog(1234);
  t.true(get.calledWith(`${API}/audit_logs/1234`));
});

test('#listAccountAuditLogs: gets the account audit_logs endpoint with no query by default', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listAccountAuditLogs();
  t.true(get.calledWith(`${API}/account/audit_logs`));
});

test('#listAccountAuditLogs: forwards filters and pagination', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listAccountAuditLogs({
    limit: 10,
    sort_order: 'desc',
    cursor: 99,
    object_type: 'FailedLogin',
    action: 'created',
    start_time: '2026-11-01T00:00:00Z',
  });
  t.true(
    get.calledWith(
      `${API}/account/audit_logs?limit=10&sort_order=desc&cursor=99&start_time=2026-11-01T00%3A00%3A00Z` +
        '&object_type=FailedLogin&action=created',
    ),
  );
});

test('#listAccountAuditLogs: does not send the workspace-only campaign filters', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.context.client.listAccountAuditLogs({ campaign_id: 3, campaign_type: 'triggered_broadcast' } as any);
  t.true(get.calledWith(`${API}/account/audit_logs`));
});

test('#getAccountAuditLog: gets a single account entry and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getAccountAuditLog(''), { message: 'auditLogId is required' });
  t.context.client.getAccountAuditLog('1234');
  t.true(get.calledWith(`${API}/account/audit_logs/1234`));
});

// Live notifications

test('#startLiveNotification: posts the request and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.startLiveNotification as any)(null), { message: 'request is required' });
  t.throws(() => (t.context.client.startLiveNotification as any)('nope'), { message: 'request is required' });
  t.throws(() => (t.context.client.startLiveNotification as any)({ notification_type: 'com.example.order' }), {
    message: 'request.identifiers is required',
  });
  t.throws(
    () =>
      (t.context.client.startLiveNotification as any)({
        identifiers: 'user_1',
        notification_type: 'com.example.order',
      }),
    { message: 'request.identifiers is required' },
  );
  t.throws(
    () =>
      (t.context.client.startLiveNotification as any)({
        identifiers: { id: 'user_1' },
        notification_type: ' ',
        attributes: { order: '1' },
        content_state: { status: 'Packed' },
      }),
    { message: 'request.notification_type is required' },
  );
  const request = {
    identifiers: { id: 'user_1' },
    notification_type: 'com.example.order',
    attributes: { order: '1001' },
    content_state: { status: 'Packed' },
  };
  t.context.client.startLiveNotification(request);
  t.true(post.calledWith(`${API}/live_notifications/start`, request));
});

test('#startLiveNotification: sends every optional field as given', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const request = {
    identifiers: { email: 'person@example.com' },
    notification_type: 'io.customer.livenotifications.segments',
    attributes: { header: 'Order 1001' },
    content_state: { status: 'Out for delivery', segmentsTotal: 4, segmentsComplete: 3 },
    device_id: 'device-token',
    platform: 'ios' as const,
    app_identifier: 'com.example.app',
    push_payload: { alert: { title: 'On its way', body: 'Order 1001 is out for delivery', sound: 'default' } },
    deep_link: 'example://orders/1001',
    expiration: 1796700000,
  };
  t.context.client.startLiveNotification(request);
  t.true(post.calledWith(`${API}/live_notifications/start`, request));
});

test('#startLiveNotification: sends an internal (cio_id) identifier as given', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const request = {
    identifiers: { internal: 'a3f1c2d4e5b60718' },
    notification_type: 'com.example.order',
    attributes: { order: '1001' },
    content_state: { status: 'Packed' },
  };
  t.context.client.startLiveNotification(request);
  t.true(post.calledWith(`${API}/live_notifications/start`, request));
});

test('#startLiveNotification: sends a cio_id identifier as given', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const request = {
    identifiers: { cio_id: '03000001' },
    notification_type: 'com.example.order',
    attributes: { order: '1001' },
    content_state: { status: 'Packed' },
  };
  t.context.client.startLiveNotification(request);
  t.true(post.calledWith(`${API}/live_notifications/start`, request));
  t.is(
    JSON.stringify(post.lastCall.args[1]),
    '{"identifiers":{"cio_id":"03000001"},"notification_type":"com.example.order","attributes":{"order":"1001"},"content_state":{"status":"Packed"}}',
  );
});

test('#startLiveNotification: sends stale_date when set, and the same body without it', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const url = `${API}/live_notifications/start`;
  const base = {
    identifiers: { id: 'user_1' },
    notification_type: 'com.example.order',
    attributes: { order: '1001' },
    content_state: { status: 'Packed' },
  };

  t.context.client.startLiveNotification({ ...base, stale_date: 1796703600 });
  t.deepEqual(post.lastCall.args, [url, { ...base, stale_date: 1796703600 }]);
  t.is(
    JSON.stringify(post.lastCall.args[1]),
    '{"identifiers":{"id":"user_1"},"notification_type":"com.example.order","attributes":{"order":"1001"},"content_state":{"status":"Packed"},"stale_date":1796703600}',
  );

  t.context.client.startLiveNotification(base);
  t.deepEqual(post.lastCall.args, [url, base]);
  t.is(
    JSON.stringify(post.lastCall.args[1]),
    '{"identifiers":{"id":"user_1"},"notification_type":"com.example.order","attributes":{"order":"1001"},"content_state":{"status":"Packed"}}',
  );
});

test('#updateLiveNotification: posts the request and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.updateLiveNotification as any)(null), { message: 'request is required' });
  t.throws(() => (t.context.client.updateLiveNotification as any)(7), { message: 'request is required' });
  t.throws(() => (t.context.client.updateLiveNotification as any)({ content_state: { status: 'Shipped' } }), {
    message: 'request.instance_id is required',
  });
  const request = {
    instance_id: '01JEXAMPLE0000000000000000',
    content_state: { status: 'Shipped' },
    attributes: { order: '1001' },
    push_payload: { alert: { title: 'Shipped', body: 'Order 1001 shipped' } },
    deep_link: 'example://orders/1001',
  };
  t.context.client.updateLiveNotification(request);
  t.true(post.calledWith(`${API}/live_notifications/update`, request));
});

test('#updateLiveNotification: sends stale_date when set, and the same body without it', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const url = `${API}/live_notifications/update`;
  const base = { instance_id: '01JEXAMPLE0000000000000000', content_state: { status: 'Shipped' } };

  t.context.client.updateLiveNotification({ ...base, stale_date: 1796703600 });
  t.deepEqual(post.lastCall.args, [url, { ...base, stale_date: 1796703600 }]);
  t.is(
    JSON.stringify(post.lastCall.args[1]),
    '{"instance_id":"01JEXAMPLE0000000000000000","content_state":{"status":"Shipped"},"stale_date":1796703600}',
  );

  t.context.client.updateLiveNotification({ ...base, stale_date: 0 });
  t.deepEqual(post.lastCall.args, [url, { ...base, stale_date: 0 }]);

  t.context.client.updateLiveNotification(base);
  t.deepEqual(post.lastCall.args, [url, base]);
  t.is(
    JSON.stringify(post.lastCall.args[1]),
    '{"instance_id":"01JEXAMPLE0000000000000000","content_state":{"status":"Shipped"}}',
  );
});

test('#endLiveNotification: posts the request and validates', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  t.throws(() => (t.context.client.endLiveNotification as any)(undefined), { message: 'request is required' });
  t.throws(() => (t.context.client.endLiveNotification as any)('nope'), { message: 'request is required' });
  t.throws(() => (t.context.client.endLiveNotification as any)({ instance_id: '' }), {
    message: 'request.instance_id is required',
  });
  t.context.client.endLiveNotification({ instance_id: '01JEXAMPLE0000000000000000' });
  t.true(post.calledWith(`${API}/live_notifications/end`, { instance_id: '01JEXAMPLE0000000000000000' }));
  const request = {
    instance_id: '01JEXAMPLE0000000000000000',
    content_state: { status: 'Delivered' },
    attributes: { order: '1001' },
    push_payload: { alert: { title: 'Delivered', body: 'Order 1001 arrived' } },
    deep_link: 'example://orders/1001',
  };
  t.context.client.endLiveNotification(request);
  t.true(post.calledWith(`${API}/live_notifications/end`, request));
});

test('#endLiveNotification: sends dismissal_date when set, and the same body without it', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const url = `${API}/live_notifications/end`;
  const base = { instance_id: '01JEXAMPLE0000000000000000', content_state: { status: 'Delivered' } };

  t.context.client.endLiveNotification({ ...base, dismissal_date: 1796703600 });
  t.deepEqual(post.lastCall.args, [url, { ...base, dismissal_date: 1796703600 }]);
  t.is(
    JSON.stringify(post.lastCall.args[1]),
    '{"instance_id":"01JEXAMPLE0000000000000000","content_state":{"status":"Delivered"},"dismissal_date":1796703600}',
  );

  t.context.client.endLiveNotification({ ...base, dismissal_date: 0 });
  t.deepEqual(post.lastCall.args, [url, { ...base, dismissal_date: 0 }]);

  t.context.client.endLiveNotification(base);
  t.deepEqual(post.lastCall.args, [url, base]);
  t.is(
    JSON.stringify(post.lastCall.args[1]),
    '{"instance_id":"01JEXAMPLE0000000000000000","content_state":{"status":"Delivered"}}',
  );
});

test('#getLiveNotification: gets the status and validates', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');
  t.throws(() => t.context.client.getLiveNotification(''), { message: 'instanceId is required' });
  t.throws(() => (t.context.client.getLiveNotification as any)(undefined), { message: 'instanceId is required' });
  t.context.client.getLiveNotification('01JEXAMPLE0000000000000000');
  t.true(get.calledWith(`${API}/live_notifications/01JEXAMPLE0000000000000000`));
  t.context.client.getLiveNotification('a/b');
  t.true(get.calledWith(`${API}/live_notifications/a%2Fb`));
});
