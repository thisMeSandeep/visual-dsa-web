import { describe, expect, it } from 'vitest';

import { createBeforeSend, withoutPageState } from './analytics';

const ORIGIN = 'https://visualdsa.site';
const LESSON = `${ORIGIN}/topic/stack/learn`;

describe('withoutPageState', () => {
  it('drops chapter and step from an absolute URL on this site', () => {
    expect(withoutPageState(`${LESSON}?step=4`, ORIGIN)).toBe(LESSON);
    expect(withoutPageState(`${LESSON}?chapter=push&step=2`, ORIGIN)).toBe(LESSON);
  });

  it('keeps every other parameter', () => {
    expect(withoutPageState(`${LESSON}?utm_source=x&step=3`, ORIGIN)).toBe(
      `${LESSON}?utm_source=x`,
    );
  });

  it('cleans a path and returns a path', () => {
    expect(withoutPageState('/topic/stack/learn?step=9', ORIGIN)).toBe('/topic/stack/learn');
  });

  it("leaves other sites' addresses and empty referrers alone", () => {
    expect(withoutPageState('https://www.google.com/?step=1', ORIGIN)).toBe(
      'https://www.google.com/?step=1',
    );
    expect(withoutPageState('', ORIGIN)).toBe('');
  });
});

describe('createBeforeSend', () => {
  it('counts a lesson once however many steps it moves through', () => {
    const beforeSend = createBeforeSend(ORIGIN);
    expect(beforeSend('event', { url: `${LESSON}?step=1` })).toEqual({ url: LESSON });
    expect(beforeSend('event', { url: `${LESSON}?step=2` })).toBeNull();
    expect(beforeSend('event', { url: `${LESSON}?step=3` })).toBeNull();
  });

  it('counts the next page, and the lesson again when the learner comes back to it', () => {
    const beforeSend = createBeforeSend(ORIGIN);
    beforeSend('event', { url: `${LESSON}?step=5` });
    expect(beforeSend('event', { url: `${ORIGIN}/topic/stack` })).toEqual({
      url: `${ORIGIN}/topic/stack`,
    });
    expect(beforeSend('event', { url: `${LESSON}?step=5` })).toEqual({ url: LESSON });
  });

  it('cleans the referrer too', () => {
    const beforeSend = createBeforeSend(ORIGIN);
    expect(
      beforeSend('event', { url: `${ORIGIN}/practice`, referrer: '/topic/stack/learn?step=7' }),
    ).toEqual({ url: `${ORIGIN}/practice`, referrer: '/topic/stack/learn' });
  });

  it('always sends events, even on a page already counted', () => {
    const beforeSend = createBeforeSend(ORIGIN);
    beforeSend('event', { url: `${LESSON}?step=1` });
    const event = { url: `${LESSON}?step=2`, name: 'lesson-finish', data: { topic: 'stack' } };
    expect(beforeSend('event', event)).toEqual({ ...event, url: LESSON });
    expect(beforeSend('event', event)).toEqual({ ...event, url: LESSON });
  });
});
