import { Injectable, computed, signal } from '@angular/core';
import { Product } from './models';

export interface CartLine { product: Product; quantity: number; }

@Injectable({ providedIn: 'root' })
export class CartStore {
  private readonly items = signal<CartLine[]>([]);
  /** One key per cart. If the reply is lost and the customer presses "buy" again, the server knows it is the same order. */
  private key = crypto.randomUUID();

  readonly lines = this.items.asReadonly();
  readonly count = computed(() => this.items().reduce((sum, l) => sum + l.quantity, 0));
  readonly totalCents = computed(() => this.items().reduce((sum, l) => sum + l.quantity * l.product.priceCents, 0));
  get idempotencyKey(): string { return this.key; }

  add(product: Product): void { this.change(product, +1); }
  remove(product: Product): void { this.change(product, -1); }
  clear(): void { this.items.set([]); this.key = crypto.randomUUID(); }

  private change(product: Product, by: number): void {
    const old = this.items().find((l) => l.product.id === product.id)?.quantity ?? 0;
    const quantity = Math.max(0, Math.min(product.stock, 20, old + by));
    if (quantity === old) return;
    this.key = crypto.randomUUID(); // a different cart is a different order
    this.items.update((all) => old === 0
      ? [...all, { product, quantity }]
      : all.map((l) => (l.product.id === product.id ? { ...l, quantity } : l)).filter((l) => l.quantity > 0));
  }
}
