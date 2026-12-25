import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AssistantStore } from './core/assistant';
import { CartStore } from './core/cart';
import { LiveUpdates } from './core/live';
import { SessionStore } from './core/session';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    @if (session.session(); as user) {
      <header class="top">
        <a class="brand" routerLink="/">ShopCore</a>
        <nav aria-label="الصفحات">
          <a routerLink="/" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">المنتجات</a>
          <a routerLink="/orders" routerLinkActive="on">الطلبات</a>
          <a routerLink="/assistant" routerLinkActive="on">المساعد</a>
          @if (session.isStaff()) { <a routerLink="/manage" routerLinkActive="on">الإدارة</a> }
        </nav>
        <span class="who"><i class="dot" [class.on]="live.connected()" [title]="live.connected() ? 'متصل' : 'غير متصل'"></i>{{ user.name }}</span>
        <button class="ghost" type="button" (click)="logout()">خروج</button>
      </header>
    }
    <main><router-outlet /></main>
  `,
})
export class App {
  protected readonly session = inject(SessionStore);
  protected readonly live = inject(LiveUpdates);
  private readonly router = inject(Router);
  private readonly cart = inject(CartStore);
  private readonly assistant = inject(AssistantStore);

  protected async logout(): Promise<void> {
    this.cart.clear(); // the next person on this computer must not see anything
    this.assistant.clear();
    await this.session.logout();
    await this.router.navigateByUrl('/login');
  }
}
