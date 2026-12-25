import { HttpClient, httpResource } from '@angular/common/http';
import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { LiveUpdates } from '../core/live';
import { Approval, ShopDocument, Usage, errorText } from '../core/models';
import { SessionStore } from '../core/session';

@Component({
  selector: 'page-manage',
  imports: [DecimalPipe, FormsModule],
  template: `
    <h1>الإدارة</h1>
    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
    <section class="card">
      <h2>طلبات تنتظر قرارك ({{ approvals.value().length }})</h2>
      @for (a of approvals.value(); track a.id) {
        <div class="line"><span>{{ a.summary }}</span>
          <span class="row"><button type="button" (click)="decide(a, true)">موافقة</button><button class="ghost" type="button" (click)="decide(a, false)">رفض</button></span>
        </div>
      } @empty { <p class="muted">لا يوجد شيء الآن.</p> }
    </section>
    @if (session.isAdmin()) {
      @if (usage.value(); as u) {
        <section class="card">
          <h2>المساعد هذا الشهر
            <label class="switch"><input type="checkbox" [checked]="u.aiEnabled" (change)="toggle(!u.aiEnabled)"> {{ u.aiEnabled ? 'يعمل' : 'متوقف' }}</label>
          </h2>
          <div class="stats">
            <div><b>{{ u.questions | number }}</b><span>سؤال</span></div>
            <div><b>{{ u.costUsd | number: '1.2-4' }}$</b><span>التكلفة</span></div>
            <div><b>{{ u.abstained | number }}</b><span>قال «لا أعرف»</span></div>
            <div><b>{{ u.p95FirstTokenMs === null ? '–' : (u.p95FirstTokenMs | number: '1.0-0') }}</b><span>أول كلمة p95 (ms)</span></div>
          </div>
          <div class="meter" role="meter" aria-label="المستعمل من الرصيد" [attr.aria-valuenow]="percent()" aria-valuemin="0" aria-valuemax="100"><i [style.width.%]="percent()"></i></div>
          <p class="muted">{{ u.used | number }} من {{ u.tokenLimit | number }} توكن</p>
        </section>
      }
    }
    <section class="card">
      <h2>مستندات المساعد</h2>
      @for (d of documents.value(); track d.id) {
        <div class="line"><span>{{ d.title }}</span><span class="status" [class]="d.status">{{ docText[d.status] }} · {{ d.chunks }} مقطع</span></div>
      }
      @if (session.isAdmin()) {
        <form class="stack" (ngSubmit)="upload()">
          <input name="title" placeholder="العنوان" aria-label="عنوان المستند" maxlength="200" required [(ngModel)]="title">
          <textarea name="body" rows="5" placeholder="## عنوان القسم&#10;نص السياسة" aria-label="نص المستند" required [(ngModel)]="body"></textarea>
          <button type="submit">أضف المستند</button>
        </form>
      }
    </section>
  `,
})
export class ManagePage {
  private readonly http = inject(HttpClient);
  private readonly live = inject(LiveUpdates);
  protected readonly session = inject(SessionStore);
  protected readonly docText = { queued: 'في الانتظار', indexed: 'جاهز', failed: 'فشل' };
  protected readonly error = signal('');
  protected title = '';
  protected body = '';

  protected readonly approvals = httpResource<Approval[]>(() => ({ url: '/api/v1/approvals', params: { live: this.live.approvals() } }), { defaultValue: [] });
  protected readonly documents = httpResource<ShopDocument[]>(() => '/api/v1/documents', { defaultValue: [] });
  protected readonly usage = httpResource<Usage>(() => (this.session.isAdmin() ? '/api/v1/admin/usage' : undefined));
  protected readonly percent = computed(() => { const u = this.usage.value(); return u ? Math.min(100, (100 * (u.used + u.reserved)) / u.tokenLimit) : 0; });

  constructor() {
    // The indexer works in the background. Look again every two seconds, but only while something is waiting.
    effect((onCleanup) => {
      if (!this.documents.value().some((d) => d.status === 'queued')) return;
      const timer = setTimeout(() => this.documents.reload(), 2_000);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected decide = (a: Approval, approve: boolean) => this.run(this.http.post(`/api/v1/approvals/${a.id}/decision`, { approve }), this.approvals);
  protected toggle = (enabled: boolean) => this.run(this.http.put('/api/v1/admin/ai', { enabled }), this.usage);
  protected async upload(): Promise<void> {
    if (await this.run(this.http.post('/api/v1/documents', { title: this.title, body: this.body }), this.documents)) this.title = this.body = '';
  }

  private async run(request: ReturnType<HttpClient['post']>, then: { reload(): boolean }): Promise<boolean> {
    this.error.set('');
    try { await firstValueFrom(request); return true; }
    catch (error) { this.error.set(errorText(error)); return false; }
    finally { then.reload(); }
  }
}
