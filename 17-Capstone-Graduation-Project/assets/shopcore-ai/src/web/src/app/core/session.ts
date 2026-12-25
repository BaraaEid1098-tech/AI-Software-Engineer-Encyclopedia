import { HttpBackend, HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Session } from './models';

/**
 * The access token lives only in this variable. It is never written to localStorage, where any script could read it.
 * After a page reload we ask for a new one with the HttpOnly cookie, which scripts cannot see at all.
 */
@Injectable({ providedIn: 'root' })
export class SessionStore {
  // HttpBackend skips our own interceptor. Otherwise "refresh" could try to refresh itself forever.
  private readonly http = new HttpClient(inject(HttpBackend));
  private readonly current = signal<Session | null>(null);
  private refreshing: Promise<boolean> | null = null;

  readonly session = this.current.asReadonly();
  readonly isLoggedIn = computed(() => this.current() !== null);
  readonly isStaff = computed(() => ['agent', 'admin'].includes(this.current()?.role ?? ''));
  readonly isAdmin = computed(() => this.current()?.role === 'admin');

  get token(): string | null { return this.current()?.accessToken ?? null; }

  async login(tenant: string, email: string, password: string): Promise<void> {
    this.current.set(await firstValueFrom(this.http.post<Session>('/api/v1/auth/login', { tenant, email, password })));
  }

  /** Ten requests can fail together, but only one refresh is sent. The others wait for the same promise. */
  refresh(): Promise<boolean> {
    this.refreshing ??= this.oneTabAtATime(() => firstValueFrom(
      this.http.post<Session>('/api/v1/auth/refresh', null, { headers: { 'X-Requested-With': 'shopcore' } }),
    )).then(
      (session) => { this.current.set(session); return true; },
      () => { this.current.set(null); return false; },
    ).finally(() => { this.refreshing = null; });
    return this.refreshing;
  }

  /** Two tabs share one cookie, and it works once. Without a queue the second tab looks like a thief to the server. */
  private oneTabAtATime<T>(work: () => Promise<T>): Promise<T> {
    return 'locks' in navigator ? navigator.locks.request('shopcore-refresh', work) as Promise<T> : work();
  }

  async logout(): Promise<void> {
    this.current.set(null);
    await firstValueFrom(this.http.post('/api/v1/auth/logout', null)).catch(() => undefined);
  }
}
