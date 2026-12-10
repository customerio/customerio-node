import { pickDefined } from '../utils';

const SEND_EMAIL_BRAND = Symbol.for('customerio-node.SendEmailRequest');
const SEND_PUSH_BRAND = Symbol.for('customerio-node.SendPushRequest');
const SEND_SMS_BRAND = Symbol.for('customerio-node.SendSMSRequest');
const SEND_WHATSAPP_BRAND = Symbol.for('customerio-node.SendWhatsAppRequest');
const SEND_INBOX_MESSAGE_BRAND = Symbol.for('customerio-node.SendInboxMessageRequest');
const SEND_IN_APP_BRAND = Symbol.for('customerio-node.SendInAppRequest');

export type Identifiers = { id: string | number } | { email: string };

/**
 * Identifies the person by their `cio_id`, the immutable identifier Customer.io
 * assigns when the person is added. Every transactional send request accepts it
 * in `identifiers` alongside the {@link Identifiers} forms.
 */
export type CioIdIdentifier = { cio_id: string };

export type SendEmailRequestRequiredOptions = {
  to: string;
  /**
   * The person the message is for. Optional for email: leave it out when `to` is
   * a single address and Customer.io uses that address as the person's `email`
   * identifier. Required when `to` lists several addresses or uses Liquid: the
   * API answers 400 without it then.
   */
  identifiers?: Identifiers | CioIdIdentifier;
};

export type SendEmailRequestOptionalOptions = Partial<{
  message_data: Record<string, any>;
  headers: Record<string, any>;
  preheader: string;
  reply_to: string;
  cc: string;
  bcc: string;
  body: string;
  body_plain: string;
  body_amp: string;
  fake_bcc: boolean;
  disable_message_retention: boolean;
  send_to_unsubscribed: boolean;
  tracked: boolean;
  queue_draft: boolean;
  send_at: number;
  disable_css_preprocessing: boolean;
  language: string;
  /**
   * When `true` and `transactional_message_id` is a trigger name that doesn't match
   * a message yet, Customer.io creates an empty message with that trigger name.
   * Numeric ids ignore it.
   */
  auto_create: boolean;
}>;

export type SendEmailRequestWithTemplate = SendEmailRequestRequiredOptions &
  SendEmailRequestOptionalOptions & {
    transactional_message_id: string | number;
  };

export type SendEmailRequestWithoutTemplate = SendEmailRequestRequiredOptions &
  SendEmailRequestOptionalOptions & {
    body: string;
    subject: string;
    from: string;
  };

export type SendEmailRequestOptions = SendEmailRequestWithTemplate | SendEmailRequestWithoutTemplate;

export type EmailMessage = Partial<SendEmailRequestWithTemplate & SendEmailRequestWithoutTemplate> & {
  attachments?: Record<string, string>;
};

const EMAIL_OPTIONAL_KEYS = [
  'message_data',
  'preheader',
  'reply_to',
  'cc',
  'bcc',
  'body_plain',
  'body_amp',
  'fake_bcc',
  'disable_message_retention',
  'send_to_unsubscribed',
  'tracked',
  'queue_draft',
  'send_at',
  'disable_css_preprocessing',
  'language',
  'auto_create',
] as const satisfies ReadonlyArray<keyof SendEmailRequestOptionalOptions>;

/**
 * Builder for a transactional email request. Pass an instance to
 * {@link APIClient.sendEmail}.
 *
 * Provide either a `transactional_message_id` (to use a Customer.io-managed
 * template) **or** inline `body`, `subject`, and `from` fields.
 *
 * @example
 * ```ts
 * const req = new SendEmailRequest({
 *   to: 'a@example.com',
 *   identifiers: { email: 'a@example.com' },
 *   transactional_message_id: 'welcome',
 *   message_data: { first_name: 'Alex' },
 * });
 * req.attach('invoice.pdf', pdfBuffer);
 * await api.sendEmail(req);
 * ```
 */
export class SendEmailRequest {
  /** The fully-shaped message payload sent to the API. */
  message: EmailMessage;

  static [Symbol.hasInstance](instance: unknown): instance is SendEmailRequest {
    return typeof instance === 'object' && instance !== null && (instance as any)[SEND_EMAIL_BRAND] === true;
  }

  constructor(opts: SendEmailRequestOptions) {
    Object.defineProperty(this, SEND_EMAIL_BRAND, { value: true });
    this.message = {
      to: opts.to,
      // Left out of the body when unset, so the API can use `to` instead.
      ...(opts.identifiers !== undefined ? { identifiers: opts.identifiers } : {}),
      headers: opts.headers || {},
      ...pickDefined(opts, EMAIL_OPTIONAL_KEYS),
    };

    if ('transactional_message_id' in opts) {
      this.message.transactional_message_id = opts.transactional_message_id;
    }

    if ('from' in opts) {
      this.message.from = opts.from;
    }

    if ('subject' in opts) {
      this.message.subject = opts.subject;
    }

    if ('body' in opts) {
      this.message.body = opts.body;
    }
  }

  /**
   * Attach a file to the email.
   *
   * By default the data is base64-encoded for you. Pass `{ encode: false }` if
   * `data` is already base64.
   *
   * @param name Filename (and attachment key — must be unique on this request).
   * @param data File contents. Any `Buffer.from`-compatible value when `encode` is `true`;
   *   a base64 string when `encode` is `false`.
   * @param options `encode` defaults to `true`.
   * @throws {Error} If an attachment with `name` already exists on this request.
   */
  // Use `any` for data here, because union types and overloads in Typescript
  // don't work well together for `Buffer.from`.
  attach(name: string, data: any, { encode = true } = {}) {
    this.message.attachments ??= {};

    if (this.message.attachments[name]) {
      throw new Error(`attachment ${name} already exists`);
    }

    if (encode) {
      this.message.attachments[name] = Buffer.from(data).toString('base64');
    } else {
      this.message.attachments[name] = data;
    }
  }
}

export type SendPushCustomPayload = {
  ios: Record<string, any>;
  android: Record<string, any>;
};

export type SendPushRequestRequiredOptions = {
  identifiers: Identifiers | CioIdIdentifier;
  transactional_message_id: string | number;
};

export type SendPushRequestOptionalOptions = Partial<{
  to: string;
  title: string;
  message: string;
  disable_message_retention: boolean;
  send_to_unsubscribed: boolean;
  queue_draft: boolean;
  message_data: Record<string, any>;
  send_at: number;
  language: string;
  image_url: string;
  link: string;
  sound: string;
  custom_data: Record<string, string>;
  device: Record<string, any>;
  custom_device: Record<string, any>;
  /**
   * When `true` and `transactional_message_id` is a trigger name that doesn't match
   * a message yet, Customer.io creates an empty message with that trigger name.
   * Numeric ids ignore it.
   */
  auto_create: boolean;
}>;

export type SendPushRequestWithoutCustomPayload = SendPushRequestRequiredOptions & SendPushRequestOptionalOptions & {};

export type SendPushRequestWithCustomPayload = SendPushRequestRequiredOptions &
  SendPushRequestOptionalOptions & {
    custom_payload: SendPushCustomPayload;
  };

export type SendPushRequestOptions = SendPushRequestWithoutCustomPayload | SendPushRequestWithCustomPayload;

export type PushMessage = Partial<
  Omit<SendPushRequestWithoutCustomPayload, 'device'> & Omit<SendPushRequestWithCustomPayload, 'device'>
>;

const PUSH_OPTIONAL_KEYS = [
  'to',
  'title',
  'message',
  'disable_message_retention',
  'send_to_unsubscribed',
  'queue_draft',
  'message_data',
  'send_at',
  'language',
  'image_url',
  'link',
  'sound',
  'custom_data',
  'auto_create',
] as const satisfies ReadonlyArray<keyof SendPushRequestOptionalOptions>;

/**
 * Builder for a transactional push notification request. Pass an instance to
 * {@link APIClient.sendPush}.
 *
 * Either supply a `transactional_message_id` to use a Customer.io template,
 * or include a `custom_payload` for a fully-custom message.
 */
export class SendPushRequest {
  message: PushMessage;

  static [Symbol.hasInstance](instance: unknown): instance is SendPushRequest {
    return typeof instance === 'object' && instance !== null && (instance as any)[SEND_PUSH_BRAND] === true;
  }

  constructor(opts: SendPushRequestOptions) {
    Object.defineProperty(this, SEND_PUSH_BRAND, { value: true });
    this.message = {
      identifiers: opts.identifiers,
      transactional_message_id: opts.transactional_message_id,
      ...pickDefined(opts, PUSH_OPTIONAL_KEYS),
      // opts.device maps to custom_device on the wire
      ...(opts.device !== undefined && { custom_device: opts.device }),
    };

    if ('custom_payload' in opts) {
      this.message.custom_payload = opts.custom_payload;
    }
  }
}

export type SMSMessage = Partial<SendSMSRequestOptions>;

export type SendSMSRequestRequiredOptions = {
  identifiers: Identifiers | CioIdIdentifier;
  transactional_message_id: string | number;
};

export type SendSMSRequestOptionalOptions = Partial<{
  to: string;
  disable_message_retention: boolean;
  send_to_unsubscribed: boolean;
  queue_draft: boolean;
  message_data: Record<string, any>;
  send_at: number;
  language: string;
  /**
   * The phone number (E.164) the SMS is sent from, or Liquid that renders to one. It
   * must be verified in your Twilio account. Overrides the message's sender.
   */
  from: string;
  /** Whether to track link clicks in this SMS. Defaults to the message's own setting. */
  tracked: boolean;
  /**
   * When `true` and `transactional_message_id` is a trigger name that doesn't match
   * a message yet, Customer.io creates an empty message with that trigger name.
   * Numeric ids ignore it.
   */
  auto_create: boolean;
}>;

export type SendSMSRequestOptions = SendSMSRequestRequiredOptions & SendSMSRequestOptionalOptions & {};

const SMS_OPTIONAL_KEYS = [
  'to',
  'disable_message_retention',
  'send_to_unsubscribed',
  'queue_draft',
  'message_data',
  'send_at',
  'language',
  'from',
  'tracked',
  'auto_create',
] as const satisfies ReadonlyArray<keyof SendSMSRequestOptionalOptions>;

/**
 * Builder for a transactional SMS request. Pass an instance to {@link APIClient.sendSMS}.
 */
export class SendSMSRequest {
  message: SMSMessage;

  static [Symbol.hasInstance](instance: unknown): instance is SendSMSRequest {
    return typeof instance === 'object' && instance !== null && (instance as any)[SEND_SMS_BRAND] === true;
  }

  constructor(opts: SendSMSRequestOptions) {
    Object.defineProperty(this, SEND_SMS_BRAND, { value: true });
    this.message = {
      identifiers: opts.identifiers,
      transactional_message_id: opts.transactional_message_id,
      ...pickDefined(opts, SMS_OPTIONAL_KEYS),
    };
  }
}

export type WhatsAppMessage = Partial<SendWhatsAppRequestOptions>;

export type SendWhatsAppRequestRequiredOptions = {
  identifiers: Identifiers | CioIdIdentifier;
  transactional_message_id: string | number;
};

export type SendWhatsAppRequestOptionalOptions = Partial<{
  to: string;
  tracked: boolean;
  disable_message_retention: boolean;
  send_to_unsubscribed: boolean;
  queue_draft: boolean;
  message_data: Record<string, any>;
  send_at: number;
  language: string;
}>;

export type SendWhatsAppRequestOptions = SendWhatsAppRequestRequiredOptions & SendWhatsAppRequestOptionalOptions & {};

const WHATSAPP_OPTIONAL_KEYS = [
  'to',
  'tracked',
  'disable_message_retention',
  'send_to_unsubscribed',
  'queue_draft',
  'message_data',
  'send_at',
  'language',
] as const satisfies ReadonlyArray<keyof SendWhatsAppRequestOptionalOptions>;

/**
 * Builder for a transactional WhatsApp request. Pass an instance to {@link APIClient.sendWhatsApp}.
 *
 * `to` is a phone number in E.164 format. It is optional here only when the
 * referenced `transactional_message_id` already defines it. The message is sent
 * from the sender set on the message itself.
 */
export class SendWhatsAppRequest {
  message: WhatsAppMessage;

  static [Symbol.hasInstance](instance: unknown): instance is SendWhatsAppRequest {
    return typeof instance === 'object' && instance !== null && (instance as any)[SEND_WHATSAPP_BRAND] === true;
  }

  constructor(opts: SendWhatsAppRequestOptions) {
    Object.defineProperty(this, SEND_WHATSAPP_BRAND, { value: true });
    this.message = {
      identifiers: opts.identifiers,
      transactional_message_id: opts.transactional_message_id,
      ...pickDefined(opts, WHATSAPP_OPTIONAL_KEYS),
    };
  }
}

export type InboxMessage = Partial<SendInboxMessageRequestOptions>;

export type SendInboxMessageRequestRequiredOptions = {
  identifiers: Identifiers | CioIdIdentifier;
  transactional_message_id: string | number;
};

export type SendInboxMessageRequestOptionalOptions = Partial<{
  disable_message_retention: boolean;
  queue_draft: boolean;
  message_data: Record<string, any>;
  send_at: number;
  language: string;
  /** Optional recipient override. Usually not needed: the message goes to the person in `identifiers`. */
  to: string;
  /**
   * When `true` and `transactional_message_id` is a trigger name that doesn't match
   * a message yet, Customer.io creates an empty message with that trigger name.
   * Numeric ids ignore it.
   */
  auto_create: boolean;
}>;

export type SendInboxMessageRequestOptions = SendInboxMessageRequestRequiredOptions &
  SendInboxMessageRequestOptionalOptions & {};

const INBOX_OPTIONAL_KEYS = [
  'disable_message_retention',
  'queue_draft',
  'message_data',
  'send_at',
  'language',
  'to',
  'auto_create',
] as const satisfies ReadonlyArray<keyof SendInboxMessageRequestOptionalOptions>;

/**
 * Builder for a transactional inbox message request. Pass an instance to
 * {@link APIClient.sendInboxMessage}.
 */
export class SendInboxMessageRequest {
  message: InboxMessage;

  static [Symbol.hasInstance](instance: unknown): instance is SendInboxMessageRequest {
    return typeof instance === 'object' && instance !== null && (instance as any)[SEND_INBOX_MESSAGE_BRAND] === true;
  }

  constructor(opts: SendInboxMessageRequestOptions) {
    Object.defineProperty(this, SEND_INBOX_MESSAGE_BRAND, { value: true });
    this.message = {
      identifiers: opts.identifiers,
      transactional_message_id: opts.transactional_message_id,
      ...pickDefined(opts, INBOX_OPTIONAL_KEYS),
    };
  }
}

export type InAppMessage = Partial<SendInAppRequestOptions>;

export type SendInAppRequestRequiredOptions = {
  identifiers: Identifiers | CioIdIdentifier;
  transactional_message_id: string | number;
};

export type SendInAppRequestOptionalOptions = Partial<{
  disable_message_retention: boolean;
  queue_draft: boolean;
  message_data: Record<string, any>;
  send_at: number;
  language: string;
  /**
   * When `true` and `transactional_message_id` is a trigger name that doesn't match
   * a message yet, Customer.io creates an empty message with that trigger name.
   * Numeric ids ignore it.
   */
  auto_create: boolean;
}>;

export type SendInAppRequestOptions = SendInAppRequestRequiredOptions & SendInAppRequestOptionalOptions & {};

const IN_APP_OPTIONAL_KEYS = [
  'disable_message_retention',
  'queue_draft',
  'message_data',
  'send_at',
  'language',
  'auto_create',
] as const satisfies ReadonlyArray<keyof SendInAppRequestOptionalOptions>;

/**
 * Builder for a transactional in-app message request. Pass an instance to
 * {@link APIClient.sendInApp}.
 */
export class SendInAppRequest {
  message: InAppMessage;

  static [Symbol.hasInstance](instance: unknown): instance is SendInAppRequest {
    return typeof instance === 'object' && instance !== null && (instance as any)[SEND_IN_APP_BRAND] === true;
  }

  constructor(opts: SendInAppRequestOptions) {
    Object.defineProperty(this, SEND_IN_APP_BRAND, { value: true });
    this.message = {
      identifiers: opts.identifiers,
      transactional_message_id: opts.transactional_message_id,
      ...pickDefined(opts, IN_APP_OPTIONAL_KEYS),
    };
  }
}
