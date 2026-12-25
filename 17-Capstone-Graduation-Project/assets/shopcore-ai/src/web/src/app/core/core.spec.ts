import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AssistantStore } from './assistant';
import { CartStore } from './cart';
import { Product } from './models';
import { createEventParser } from './sse';

const lamp: Product = { id: 'p1', sku: 'GFT', name: 'مصباح', description: '', category: 'هدايا', priceCents: 15900, stock: 2 };

describe('createEventParser', () => {
  it('joins an event that was cut in the middle', () => {
    const parse = createEventParser();
    expect(parse('event: token\ndata: {"te')).toEqual([]);
    expect(parse('xt":"مرحبا"}\n\nevent: done\nda')).toEqual([{ name: 'token', data: { text: 'مرحبا' } }]);
    expect(parse('ta: {}\n\n')).toEqual([{ name: 'done', data: {} }]);
  });
});

describe('CartStore', () => {
  it('never goes above the stock and counts money in whole numbers', () => {
    const cart = TestBed.inject(CartStore);
    cart.add(lamp); cart.add(lamp); cart.add(lamp);
    expect(cart.count()).toBe(2);
    expect(cart.totalCents()).toBe(31800);
  });

  it('keeps one key while the cart is the same, and changes it with the cart', () => {
    const cart = TestBed.inject(CartStore);
    cart.add(lamp);
    const key = cart.idempotencyKey;
    expect(cart.idempotencyKey).toBe(key);
    cart.add(lamp);
    expect(cart.idempotencyKey).not.toBe(key);
  });
});

describe('AssistantStore', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('writes the answer word by word and keeps the sources', async () => {
    const body = 'event: sources\ndata: {"items":[{"index":1,"title":"س"}]}\n\nevent: token\ndata: {"text":"30"}\n\nevent: token\ndata: {"text":" يومًا [1]"}\n\nevent: done\ndata: {"citations":[1]}\n\n';
    vi.stubGlobal('fetch', async () => new Response(body));
    const store = TestBed.inject(AssistantStore);
    await store.ask('كم المدة؟');
    const answer = store.messages().at(-1)!;
    expect([answer.text, answer.state, answer.cited]).toEqual(['30 يومًا [1]', 'done', [1]]);
    expect(store.busy()).toBe(false);
  });

  it('shows the sentence of the server when the quota is finished', async () => {
    vi.stubGlobal('fetch', async () => new Response('{"title":"انتهى رصيد المساعد"}', { status: 429 }));
    const store = TestBed.inject(AssistantStore);
    await store.ask('سؤال');
    expect(store.messages().at(-1)).toMatchObject({ state: 'error', text: 'انتهى رصيد المساعد' });
  });
});
