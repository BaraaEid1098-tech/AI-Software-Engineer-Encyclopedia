import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { errorText } from '../core/models';
import { SessionStore } from '../core/session';

@Component({
  selector: 'page-login',
  imports: [FormsModule],
  template: `
    <form class="card login" (ngSubmit)="submit()">
      <h1>أهلًا بك في ShopCore</h1>
      <label>المتجر
        <select name="tenant" [(ngModel)]="tenant"><option value="nakheel">متجر النخيل</option><option value="bahr">متجر البحر</option></select>
      </label>
      <label>الدور
        <select name="role" [(ngModel)]="role"><option value="customer">عميل</option><option value="agent">موظف دعم</option><option value="admin">مدير</option></select>
      </label>
      <label>كلمة المرور <input name="password" type="password" autocomplete="current-password" required [(ngModel)]="password"></label>
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      <button type="submit" [disabled]="busy()">{{ busy() ? 'لحظة…' : 'دخول' }}</button>
      <p class="hint">نسخة تجريبية. كلمة المرور موجودة في ملف README.</p>
    </form>
  `,
})
export class LoginPage {
  private readonly session = inject(SessionStore);
  private readonly router = inject(Router);
  protected tenant = 'nakheel';
  protected role = 'customer';
  protected password = '';
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected async submit(): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try {
      await this.session.login(this.tenant, `${this.role}@${this.tenant}.test`, this.password);
      await this.router.navigateByUrl('/');
    } catch (error) {
      this.error.set(errorText(error));
    } finally {
      this.busy.set(false);
    }
  }
}
