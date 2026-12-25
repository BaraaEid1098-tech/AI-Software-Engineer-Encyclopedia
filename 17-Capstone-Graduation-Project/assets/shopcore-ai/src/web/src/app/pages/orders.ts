import { HttpClient, httpResource } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { LiveUpdates } from '../core/live';
import { Order, OrderStatus, STATUS_TEXT, errorText } from '../core/models';
import { MoneyPipe } from '../core/money.pipe';
import { SessionStore } from '../core/session';

@Component({
  selector: 'page-orders',
  imports: [MoneyPipe, DatePipe],
  template: `
    <h1>{{ session.isStaff() ? 'طلبات المتجر' : 'طلباتي' }}</h1>
    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
    <div class="stack">
      @for (o of orders.value(); track o.id) {
        <article class="card order">
          <div>
            <h2>طلب {{ o.number }} <span class="status" [class]="o.status">{{ statusText[o.status] }}</span></h2>
            <p class="muted">{{ o.createdAt | date: 'yyyy/MM/dd HH:mm' }}</p>
            <p>@for (l of o.lines; track l.productId) { <span>{{ l.name }} × {{ l.quantity }}</span>@if (!$last) {، } }</p>
          </div>
          <strong>{{ o.totalCents | money }}</strong>
          <div class="row">
            @for (next of moves(o); track next.to) { <button type="button" [class.ghost]="next.to === 'cancelled'" (click)="move(o, next.to)">{{ next.text }}</button> }
          </div>
        </article>
      } @empty { @if (!orders.isLoading()) { <p class="muted">لا توجد طلبات بعد.</p> } }
    </div>
  `,
})
export class OrdersPage {
  private readonly http = inject(HttpClient);
  private readonly live = inject(LiveUpdates);
  protected readonly session = inject(SessionStore);
  protected readonly statusText = STATUS_TEXT;
  protected readonly error = signal('');
  /** The counter is part of the question, so a push from the server asks it again. */
  protected readonly orders = httpResource<Order[]>(() => ({ url: '/api/v1/orders', params: { live: this.live.orders() } }), { defaultValue: [] });

  protected moves(order: Order): { to: OrderStatus; text: string }[] {
    if (order.status === 'pending') return [{ to: 'paid', text: 'ادفع (تجريبي)' }, { to: 'cancelled', text: 'إلغاء' }];
    if (!this.session.isStaff()) return [];
    if (order.status === 'paid') return [{ to: 'shipped', text: 'تم الشحن' }];
    if (order.status === 'shipped') return [{ to: 'delivered', text: 'تم التوصيل' }];
    return [];
  }

  protected async move(order: Order, status: OrderStatus): Promise<void> {
    this.error.set('');
    try {
      await firstValueFrom(this.http.post(`/api/v1/orders/${order.number}/status`, { status }));
      this.orders.reload();
    } catch (error) { this.error.set(errorText(error)); }
  }
}
