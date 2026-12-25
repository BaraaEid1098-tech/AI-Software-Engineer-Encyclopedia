import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { CartStore } from '../core/cart';
import { Order, Page, Product, errorText } from '../core/models';
import { MoneyPipe } from '../core/money.pipe';

@Component({
  selector: 'page-products',
  imports: [FormsModule, MoneyPipe],
  template: `
    <div class="split">
      <section>
        <form class="row" (ngSubmit)="search()">
          <input name="q" type="search" placeholder="ابحث عن منتج" aria-label="ابحث عن منتج" [(ngModel)]="query">
          <button type="submit">بحث</button>
        </form>
        <div class="grid">
          @for (p of products(); track p.id) {
            <article class="card product">
              <span class="tag">{{ p.category }}</span>
              <h2>{{ p.name }}</h2>
              <p>{{ p.description }}</p>
              <footer>
                <strong>{{ p.priceCents | money }}</strong>
                @if (p.stock === 0) { <span class="muted">نفد المخزون</span> }
                @else { <button type="button" (click)="cart.add(p)">أضف</button> }
              </footer>
              @if (p.stock > 0 && p.stock < 10) { <small class="low">بقي {{ p.stock }} فقط</small> }
            </article>
          } @empty { @if (!busy()) { <p class="muted">لا توجد منتجات مطابقة.</p> } }
        </div>
        @if (next()) { <button class="ghost wide" type="button" [disabled]="busy()" (click)="load()">عرض المزيد</button> }
      </section>
      <aside class="card cart" aria-label="السلة">
        <h2>السلة ({{ cart.count() }})</h2>
        @for (line of cart.lines(); track line.product.id) {
          <div class="line">
            <span>{{ line.product.name }}</span>
            <span class="qty">
              <button class="ghost" type="button" aria-label="أنقص واحدًا" (click)="cart.remove(line.product)">−</button>{{ line.quantity }}
              <button class="ghost" type="button" aria-label="زد واحدًا" (click)="cart.add(line.product)">+</button>
            </span>
          </div>
        } @empty { <p class="muted">السلة فارغة.</p> }
        @if (cart.count()) {
          <p class="total">المجموع <strong>{{ cart.totalCents() | money }}</strong></p>
          <button class="wide" type="button" [disabled]="busy()" (click)="buy()">تأكيد الطلب</button>
        }
        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      </aside>
    </div>
  `,
})
export class ProductsPage {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  protected readonly cart = inject(CartStore);
  protected query = '';
  protected readonly products = signal<Product[]>([]);
  protected readonly next = signal<string | null>(null);
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  constructor() { void this.load(); }

  protected search(): void { this.products.set([]); this.next.set(null); void this.load(); }

  protected async load(): Promise<void> {
    await this.guard(async () => {
      const params: Record<string, string> = { limit: '9' };
      if (this.query.trim()) params['q'] = this.query.trim();
      if (this.next()) params['cursor'] = this.next()!;
      const page = await firstValueFrom(this.http.get<Page<Product>>('/api/v1/products', { params }));
      this.products.update((old) => [...old, ...page.items]);
      this.next.set(page.nextCursor);
    });
  }

  protected async buy(): Promise<void> {
    await this.guard(async () => {
      const items = this.cart.lines().map((l) => ({ productId: l.product.id, quantity: l.quantity }));
      await firstValueFrom(this.http.post<Order>('/api/v1/orders', { items }, { headers: { 'Idempotency-Key': this.cart.idempotencyKey } }));
      this.cart.clear();
      await this.router.navigateByUrl('/orders');
    });
  }

  private async guard(work: () => Promise<void>): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try { await work(); } catch (error) { this.error.set(errorText(error)); } finally { this.busy.set(false); }
  }
}
