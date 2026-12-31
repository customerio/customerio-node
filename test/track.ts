import type { TestFn } from 'ava';
import avaTest from 'ava';
import type { SinonStub } from 'sinon';
import sinon from 'sinon';
import { TrackClient } from '../lib/track';
import type { MetricRequestData } from '../lib/request';
import { MissingParamError } from '../lib/utils';
import { RegionUS, RegionEU } from '../lib/regions';
import { IdentifierType } from '../lib/types';

type TestContext = { client: TrackClient };

const test = avaTest as TestFn<TestContext>;

test.beforeEach((t) => {
  t.context.client = new TrackClient('123', 'abc');
});

const ID_INPUTS = Object.freeze([
  [1, '1'],
  ['2 ', encodeURIComponent('2 ')],
  ['3/', encodeURIComponent('3/')],
  ['%&*/test.#@!~', encodeURIComponent('%&*/test.#@!~')],
]);

test('constructor sets necessary variables', (t) => {
  t.is(t.context.client.siteid, '123');
  t.is(t.context.client.apikey, 'abc');
  t.is(t.context.client.trackRoot, 'https://track.customer.io/api/v1');
  t.is(t.context.client.trackV2Root, 'https://track.customer.io/api/v2');

  t.truthy(t.context.client.request);
  t.is(t.context.client.request.siteid, '123');
  t.is(t.context.client.request.apikey, 'abc');
});

test('constructor sets correct URL for RegionUS', (t) => {
  let client = new TrackClient('123', 'abc', { region: RegionUS });

  t.is(client.trackRoot, 'https://track.customer.io/api/v1');
  t.is(client.trackV2Root, 'https://track.customer.io/api/v2');
});

test('constructor sets correct URL for RegionEU', (t) => {
  let client = new TrackClient('123', 'abc', { region: RegionEU });

  t.is(client.trackRoot, 'https://track-eu.customer.io/api/v1');
  t.is(client.trackV2Root, 'https://track-eu.customer.io/api/v2');
});

test('constructor sets correct URL for custom URL', (t) => {
  let client = new TrackClient('123', 'abc', { url: 'https://example.com/url' });

  t.is(client.siteid, '123');
  t.is(client.apikey, 'abc');
  t.is(client.trackRoot, 'https://example.com/url');
  t.is(client.trackV2Root, 'https://example.com/url');

  t.truthy(client.request);
  t.is(client.request.siteid, '123');
  t.is(client.request.apikey, 'abc');
});

test('constructor swaps /api/v1 to /api/v2 in a custom URL when present', (t) => {
  let client = new TrackClient('123', 'abc', { url: 'https://example.com/api/v1' });

  t.is(client.trackRoot, 'https://example.com/api/v1');
  t.is(client.trackV2Root, 'https://example.com/api/v2');
});

test('passing in an invalid region throws an error', (t) => {
  t.throws(
    () => {
      new TrackClient('123', 'abc', { region: 'au' } as any);
    },
    {
      message: 'region must be one of Regions.US or Regions.EU',
    },
  );
});

ID_INPUTS.forEach(([input, expected]) => {
  test(`#identify works for ${input}`, (t) => {
    sinon.stub(t.context.client.request, 'put');
    t.throws(() => t.context.client.identify(''), { message: 'customerId is required' });

    t.context.client.identify(input);
    t.truthy((t.context.client.request.put as SinonStub).calledWith(`${RegionUS.trackUrl}/customers/${expected}`, {}));
  });
});

ID_INPUTS.forEach(([input, expected]) => {
  test(`#destroy works for ${input}`, (t) => {
    sinon.stub(t.context.client.request, 'destroy');
    t.throws(() => t.context.client.destroy(''), { message: 'customerId is required' });

    t.context.client.destroy(input);
    t.truthy((t.context.client.request.destroy as SinonStub).calledWith(`${RegionUS.trackUrl}/customers/${expected}`));
  });
});

ID_INPUTS.forEach(([input, expected]) => {
  test(`#suppress works for ${input}`, (t) => {
    sinon.stub(t.context.client.request, 'post');
    t.throws(() => t.context.client.suppress(''), { message: 'customerId is required' });

    t.context.client.suppress(input);
    t.truthy(
      (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.trackUrl}/customers/${expected}/suppress`),
    );
  });
});

ID_INPUTS.forEach(([input, expected]) => {
  test(`#unsuppress works for ${input}`, (t) => {
    sinon.stub(t.context.client.request, 'post');
    t.throws(() => t.context.client.unsuppress(''), { message: 'customerId is required' });

    t.context.client.unsuppress(input);
    t.truthy(
      (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.trackUrl}/customers/${expected}/unsuppress`),
    );
  });
});

ID_INPUTS.forEach(([input, expected]) => {
  test(`#track with customer id works for ${input}`, (t) => {
    sinon.stub(t.context.client.request, 'post');
    t.throws(() => t.context.client.track(''), { message: 'customerId is required' });

    t.throws(() => t.context.client.track(input, { data: {} }), { message: 'data.name is required' });
    t.context.client.track(input, { name: 'purchase', data: 'yep' });
    t.truthy(
      (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.trackUrl}/customers/${expected}/events`, {
        name: 'purchase',
        data: 'yep',
      }),
    );
  });
});

test('#trackAnonymous works', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.throws(() => t.context.client.trackAnonymous(''), { message: 'data.name is required' });
  t.throws(() => t.context.client.trackAnonymous('123'), { message: 'data.name is required' });
  t.throws(() => t.context.client.trackAnonymous('123', { data: {} }), { message: 'data.name is required' });
  t.context.client.trackAnonymous('123', { name: 'purchase', data: 'yep' });
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.trackUrl}/events`, {
      anonymous_id: '123',
      name: 'purchase',
      data: 'yep',
    }),
  );
});

test('#trackAnonymous ignores blank anonymousId', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.context.client.trackAnonymous('', { name: 'purchase', data: 'yep' });
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.trackUrl}/events`, {
      name: 'purchase',
      data: 'yep',
    }),
  );
});

test('#trackPush works', (t) => {
  sinon.stub(t.context.client.request, 'post');
  t.context.client.trackPush();
  t.truthy((t.context.client.request.post as SinonStub).calledWith(`${RegionUS.trackUrl}/push/events`, {}));

  t.context.client.trackPush({
    delivery_id: 'RPILAgUBcRhIBqSfeiIwdIYJKxTY',
    event: 'opened',
    device_id: 'CIO-Delivery-Token from the notification',
    timestamp: 1613063089,
  });
  t.truthy(
    (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.trackUrl}/push/events`, {
      delivery_id: 'RPILAgUBcRhIBqSfeiIwdIYJKxTY',
      event: 'opened',
      device_id: 'CIO-Delivery-Token from the notification',
      timestamp: 1613063089,
    }),
  );
});

ID_INPUTS.forEach(([input, expected]) => {
  test(`#trackPageView works for ${input}`, (t) => {
    sinon.stub(t.context.client.request, 'post');
    t.throws(() => (t.context.client.trackPageView as any)(''), { message: 'customerId is required' });

    t.throws(() => t.context.client.trackPageView(input, ''), { message: 'path is required' });
    t.context.client.trackPageView(input, '#home');
    t.truthy(
      (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.trackUrl}/customers/${expected}/events`, {
        type: 'page',
        name: '#home',
      }),
    );
  });
});

ID_INPUTS.forEach(([input, expected]) => {
  test(`#addDevice works for ${input}`, (t) => {
    sinon.stub(t.context.client.request, 'put');

    t.throws(() => t.context.client.addDevice(null as any, '', 'ios', { primary: true }), {
      message: 'customerId is required',
    });
    t.throws(() => t.context.client.addDevice(input, '', 'ios', { primary: true }), {
      message: 'device_id is required',
    });
    t.throws(() => t.context.client.addDevice(input, '123', '', { primary: true }), {
      message: 'platform is required',
    });

    t.context.client.addDevice(input, '123', 'ios', { primary: true, last_used: 1613063089 });
    t.truthy(
      (t.context.client.request.put as SinonStub).calledWith(`${RegionUS.trackUrl}/customers/${expected}/devices`, {
        device: {
          id: '123',
          platform: 'ios',
          last_used: 1613063089,
          attributes: {
            primary: true,
          },
        },
      }),
    );
  });
});

test('#addDevice works with an empty data parameter', (t) => {
  sinon.stub(t.context.client.request, 'put');
  t.context.client.addDevice(1, '123', 'ios');
  t.truthy(
    (t.context.client.request.put as SinonStub).calledWith(`${RegionUS.trackUrl}/customers/1/devices`, {
      device: {
        id: '123',
        platform: 'ios',
      },
    }),
  );
});

test('#addDevice preserves a last_used timestamp of 0', (t) => {
  const put = sinon.stub(t.context.client.request, 'put');
  t.context.client.addDevice(1, '123', 'ios', { last_used: 0 });
  t.true(
    put.calledWith(`${RegionUS.trackUrl}/customers/1/devices`, {
      device: {
        id: '123',
        platform: 'ios',
        last_used: 0,
      },
    }),
  );
});

test('#deleteDevice works', (t) => {
  sinon.stub(t.context.client.request, 'destroy');
  t.throws(() => (t.context.client.deleteDevice as any)(''), { message: 'customerId is required' });
  t.throws(() => t.context.client.deleteDevice(1, ''), { message: 'deviceToken is required' });

  [
    [
      [1, '1'],
      ['abc123', 'abc123'],
    ],
    [
      ['1 ', encodeURIComponent('1 ')],
      ['abc:123 ', encodeURIComponent('abc:123 ')],
    ],
    [
      ['1/', encodeURIComponent('1/')],
      ['1/2==', encodeURIComponent('1/2==')],
    ],
  ].forEach(([[customerId, encodedCustomerId], [token, encodedToken]]) => {
    t.context.client.deleteDevice(customerId, token);
    t.truthy(
      (t.context.client.request.destroy as SinonStub).calledWith(
        `${RegionUS.trackUrl}/customers/${encodedCustomerId}/devices/${encodedToken}`,
      ),
    );
  });
});

test('#mergeCustomers validations work', (t) => {
  t.throws(() => t.context.client.mergeCustomers(IdentifierType.Id, '', IdentifierType.Id, 'id2'), {
    message: 'primaryId is required',
  });
  t.throws(() => t.context.client.mergeCustomers(IdentifierType.Email, 'id1', IdentifierType.CioId, ''), {
    message: 'secondaryId is required',
  });
});

test('#mergeCustomers works', (t) => {
  sinon.stub(t.context.client.request, 'post');
  [
    ['email', 'cool.person@company.com', 'email', 'cperson@gmail.com'],
    ['id', 'cool.person@company.com', 'cio_id', 'person2'],
    ['cio_id', 'CIO123', 'id', 'person1'],
  ].forEach(([pTypeString, pId, sTypeString, sId]) => {
    t.context.client.mergeCustomers(pTypeString as IdentifierType, pId, sTypeString as IdentifierType, sId);
    t.truthy(
      (t.context.client.request.post as SinonStub).calledWith(`${RegionUS.trackUrl}/merge_customers`, {
        primary: {
          [pTypeString]: pId,
        },
        secondary: {
          [sTypeString]: sId,
        },
      }),
    );
  });
});

test('#mergeCustomers: fails if id_type is not id, cio_id nor email', (t) => {
  t.throws(() => (t.context.client.mergeCustomers as any)(undefined, 'id1', IdentifierType.Id, 'id2'), {
    message: 'primaryIdType and secondaryIdType must be one of "id", "cio_id", or "email"',
  });

  t.throws(() => (t.context.client.mergeCustomers as any)(IdentifierType.Id, 'id1', undefined, 'id2'), {
    message: 'primaryIdType and secondaryIdType must be one of "id", "cio_id", or "email"',
  });
});

test('#mergeCustomers: still refuses phone on either side and sends nothing', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');

  t.throws(() => t.context.client.mergeCustomers(IdentifierType.Phone, '+15555550100', IdentifierType.Id, 'id2'), {
    message: 'primaryIdType and secondaryIdType must be one of "id", "cio_id", or "email"',
  });
  t.throws(() => t.context.client.mergeCustomers(IdentifierType.Id, 'id1', IdentifierType.Phone, '+15555550100'), {
    message: 'primaryIdType and secondaryIdType must be one of "id", "cio_id", or "email"',
  });
  t.false(post.called);
});

test('#batch posts to /api/v2/batch with the operations array', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const operations = [
    { type: 'person', identifiers: { id: '1' }, action: 'identify', attributes: { plan: 'pro' } },
    { type: 'person', identifiers: { id: '1' }, action: 'event', name: 'signup' },
  ];

  t.context.client.batch(operations);

  t.true(post.calledOnce);
  t.true(post.calledWith('https://track.customer.io/api/v2/batch', { batch: operations }));
});

test('#batch uses the EU v2 root when constructed with RegionEU', (t) => {
  let client = new TrackClient('123', 'abc', { region: RegionEU });
  const post = sinon.stub(client.request, 'post');
  const operations = [{ type: 'person', identifiers: { id: '1' }, action: 'identify' }];

  client.batch(operations);

  t.true(post.calledOnce);
  t.true(post.calledWith('https://track-eu.customer.io/api/v2/batch', { batch: operations }));
});

test('#batch throws when operations is empty', (t) => {
  t.throws(() => t.context.client.batch([]), { message: 'operations is required' });
});

test('#batch throws when operations is not an array', (t) => {
  t.throws(() => (t.context.client.batch as any)(undefined), { message: 'operations is required' });
  t.throws(() => (t.context.client.batch as any)({ batch: [] }), { message: 'operations is required' });
});

test('#getAccountRegion gets the accounts/region endpoint', (t) => {
  const get = sinon.stub(t.context.client.request, 'get');

  t.context.client.getAccountRegion();

  t.true(get.calledOnce);
  t.true(get.calledWith('https://track.customer.io/api/v1/accounts/region'));
});

test('#getAccountRegion uses the EU root when constructed with RegionEU', (t) => {
  let client = new TrackClient('123', 'abc', { region: RegionEU });
  const get = sinon.stub(client.request, 'get');

  client.getAccountRegion();

  t.true(get.calledWith('https://track-eu.customer.io/api/v1/accounts/region'));
});

test('#entity posts the operation to /api/v2/entity', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const operation = { type: 'person', identifiers: { id: '1' }, action: 'identify', attributes: { plan: 'pro' } };

  t.context.client.entity(operation);

  t.true(post.calledOnce);
  t.true(post.calledWith('https://track.customer.io/api/v2/entity', operation));
});

test('#entity uses the EU v2 root when constructed with RegionEU', (t) => {
  let client = new TrackClient('123', 'abc', { region: RegionEU });
  const post = sinon.stub(client.request, 'post');
  const operation = { type: 'person', identifiers: { id: '1' }, action: 'identify' };

  client.entity(operation);

  t.true(post.calledWith('https://track-eu.customer.io/api/v2/entity', operation));
});

test('#entity throws when the operation is not a non-empty object', (t) => {
  t.throws(() => (t.context.client.entity as any)(undefined), { message: 'operation is required' });
  t.throws(() => (t.context.client.entity as any)('nope'), { message: 'operation is required' });
  t.throws(() => (t.context.client.entity as any)([]), { message: 'operation is required' });
  t.throws(() => t.context.client.entity({}), { message: 'operation is required' });
});

test('#addCustomersToSegment posts ids to the add_customers endpoint', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');

  t.context.client.addCustomersToSegment(7, ['1', '2']);

  t.true(post.calledOnce);
  t.true(
    post.calledWith('https://track.customer.io/api/v1/segments/7/add_customers', { ids: ['1', '2'] }),
  );
});

test('#addCustomersToSegment appends id_type when provided', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');

  t.context.client.addCustomersToSegment(7, ['a@example.com'], IdentifierType.Email);

  t.true(
    post.calledWith('https://track.customer.io/api/v1/segments/7/add_customers?id_type=email', {
      ids: ['a@example.com'],
    }),
  );
});

test('#addCustomersToSegment accepts idType phone', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');

  t.context.client.addCustomersToSegment(7, ['+15555550100'], IdentifierType.Phone);

  t.true(
    post.calledOnceWithExactly('https://track.customer.io/api/v1/segments/7/add_customers?id_type=phone', {
      ids: ['+15555550100'],
    }),
  );
});

test('#addCustomersToSegment validates its inputs', (t) => {
  t.throws(() => t.context.client.addCustomersToSegment('', ['1']), { message: 'segmentId is required' });
  t.throws(() => t.context.client.addCustomersToSegment(7, []), { message: 'customerIds is required' });
  t.throws(() => (t.context.client.addCustomersToSegment as any)(7, '1'), { message: 'customerIds is required' });
  t.throws(() => t.context.client.addCustomersToSegment(7, ['1'], 'nope' as any), {
    message: 'idType must be one of "id", "cio_id", "email", or "phone"',
  });
});

test('#removeCustomersFromSegment posts ids to the remove_customers endpoint', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');

  t.context.client.removeCustomersFromSegment(7, ['1', '2'], IdentifierType.Id);

  t.true(post.calledOnce);
  t.true(
    post.calledWith('https://track.customer.io/api/v1/segments/7/remove_customers?id_type=id', {
      ids: ['1', '2'],
    }),
  );
});

test('#removeCustomersFromSegment omits id_type when not provided', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');

  t.context.client.removeCustomersFromSegment(7, ['1', '2']);

  t.true(
    post.calledWith('https://track.customer.io/api/v1/segments/7/remove_customers', { ids: ['1', '2'] }),
  );
});

test('#removeCustomersFromSegment accepts idType phone', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');

  t.context.client.removeCustomersFromSegment(7, ['+15555550100'], IdentifierType.Phone);

  t.true(
    post.calledOnceWithExactly('https://track.customer.io/api/v1/segments/7/remove_customers?id_type=phone', {
      ids: ['+15555550100'],
    }),
  );
});

test('#removeCustomersFromSegment validates its inputs', (t) => {
  t.throws(() => t.context.client.removeCustomersFromSegment('', ['1']), { message: 'segmentId is required' });
  t.throws(() => t.context.client.removeCustomersFromSegment(7, []), { message: 'customerIds is required' });
  t.throws(() => t.context.client.removeCustomersFromSegment(7, ['1'], 'nope' as any), {
    message: 'idType must be one of "id", "cio_id", "email", or "phone"',
  });
});

test('#submitForm posts the data wrapped under a data key', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');

  t.context.client.submitForm('signup', { email: 'a@example.com', plan: 'pro' });

  t.true(post.calledOnce);
  t.true(
    post.calledWith('https://track.customer.io/api/v1/forms/signup/submit', {
      data: { email: 'a@example.com', plan: 'pro' },
    }),
  );
});

test('#submitForm validates its inputs', (t) => {
  t.throws(() => t.context.client.submitForm('', { email: 'a@example.com' }), { message: 'formId is required' });
  t.throws(() => t.context.client.submitForm('signup', {}), { message: 'data is required' });
  t.throws(() => (t.context.client.submitForm as any)('signup', null), { message: 'data is required' });
  t.throws(() => (t.context.client.submitForm as any)('signup', 'nope'), { message: 'data is required' });
  t.throws(() => (t.context.client.submitForm as any)('signup'), { message: 'data is required' });
});

test('#reportMetric posts to the /metrics endpoint', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const data = { delivery_id: 'abc', metric: 'opened', timestamp: 1613063089 };

  t.context.client.reportMetric(data);

  t.true(post.calledOnce);
  t.true(post.calledWith('https://track.customer.io/api/v1/metrics', data));
});

test('#reportMetric throws when delivery_id is missing', (t) => {
  t.throws(() => t.context.client.reportMetric(), { message: 'data.delivery_id is required' });
  t.throws(() => t.context.client.reportMetric({ metric: 'opened' }), {
    message: 'data.delivery_id is required',
  });
});

test('#reportMetric throws before sending when metric is missing or empty', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');

  for (const data of [
    { delivery_id: 'abc' },
    { delivery_id: 'abc', metric: '' },
    { delivery_id: 'abc', metric: '  ' },
    { delivery_id: 'abc', metric: null as unknown as string },
    { delivery_id: 'abc', event: '' } as MetricRequestData,
    { delivery_id: 'abc', event: 7 } as MetricRequestData,
    { delivery_id: 'abc', metric: '', event: 'opened' } as MetricRequestData,
  ]) {
    const error = t.throws(() => t.context.client.reportMetric(data), { instanceOf: MissingParamError });
    t.is(error?.message, 'metric is required');
  }
  t.false(post.called);
});

test('#reportMetric sends a valid metric body exactly as given', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const data = {
    delivery_id: 'abc',
    metric: 'clicked',
    timestamp: 1613063089,
    recipient: 'a@example.com',
    href: 'https://example.com',
  };

  t.context.client.reportMetric(data);

  t.true(post.calledOnce);
  t.is(post.firstCall.args[0], 'https://track.customer.io/api/v1/metrics');
  t.is(post.firstCall.args[1], data);
  t.is(
    JSON.stringify(post.firstCall.args[1]),
    '{"delivery_id":"abc","metric":"clicked","timestamp":1613063089,"recipient":"a@example.com","href":"https://example.com"}',
  );
});

test('#reportMetric still sends the older event and payload shapes as given', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');
  const event = { delivery_id: 'abc', event: 'opened' } as MetricRequestData;
  const wrapped = { delivery_id: 'abc', payload: { delivery_id: 'abc', metric: 'opened' } } as MetricRequestData;

  t.context.client.reportMetric(event);
  t.context.client.reportMetric(wrapped);

  t.is(post.callCount, 2);
  t.is(post.firstCall.args[1], event);
  t.is(post.secondCall.args[1], wrapped);
});

test('#unsubscribe posts to the root-level /unsubscribe path', (t) => {
  const post = sinon.stub(t.context.client.request, 'post');

  t.context.client.unsubscribe('RPILAgUBcRhIBqSfeiIwdIYJKxTY');

  t.true(post.calledOnce);
  t.true(
    post.calledWith('https://track.customer.io/unsubscribe/RPILAgUBcRhIBqSfeiIwdIYJKxTY', { unsubscribe: true }),
  );
});

test('#unsubscribe forwards a false flag and uses the EU host', (t) => {
  let client = new TrackClient('123', 'abc', { region: RegionEU });
  const post = sinon.stub(client.request, 'post');

  client.unsubscribe('abc', false);

  t.true(post.calledWith('https://track-eu.customer.io/unsubscribe/abc', { unsubscribe: false }));
});

test('#unsubscribe throws when deliveryId is empty', (t) => {
  t.throws(() => t.context.client.unsubscribe(''), { message: 'deliveryId is required' });
});
