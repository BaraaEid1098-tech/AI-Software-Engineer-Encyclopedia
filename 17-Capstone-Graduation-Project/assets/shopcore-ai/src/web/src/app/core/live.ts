import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { SessionStore } from './session';

/** Listens to the server while the user is signed in. Pages watch the two counters and reload when they change. */
@Injectable({ providedIn: 'root' })
export class LiveUpdates {
  private readonly session = inject(SessionStore);
  private connection: HubConnection | null = null;

  readonly orders = signal(0);
  readonly approvals = signal(0);
  readonly connected = signal(false);

  constructor() {
    effect(() => {
      const signedIn = this.session.isLoggedIn();
      untracked(() => void (signedIn ? this.start() : this.stop()));
    });
  }

  private async start(): Promise<void> {
    if (this.connection) return;
    const connection = new HubConnectionBuilder()
      .withUrl('/hubs/notifications', { accessTokenFactory: () => this.session.token ?? '' })
      .withAutomaticReconnect([0, 2_000, 5_000, 10_000, 30_000])
      .configureLogging(LogLevel.Error)
      .build();
    this.connection = connection;
    const bump = (counter: typeof this.orders) => counter.update((n) => n + 1);
    connection.on('order.placed', () => bump(this.orders));
    connection.on('order.status_changed', () => { bump(this.orders); bump(this.approvals); });
    connection.on('approval.requested', () => bump(this.approvals));
    connection.onreconnecting(() => this.connected.set(false));
    // Messages sent while we were away are lost, so read everything again.
    connection.onreconnected(() => { this.connected.set(true); bump(this.orders); bump(this.approvals); });
    connection.onclose(() => this.connected.set(false));
    await connection.start().then(() => this.connected.set(true), () => { this.connection = null; });
  }

  private async stop(): Promise<void> {
    const old = this.connection;
    this.connection = null;
    this.connected.set(false);
    await old?.stop();
  }
}
