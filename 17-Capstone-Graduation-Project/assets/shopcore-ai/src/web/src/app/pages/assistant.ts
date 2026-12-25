import { Component, ElementRef, effect, inject, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AssistantStore, toolText } from '../core/assistant';

@Component({
  selector: 'page-assistant',
  imports: [FormsModule],
  template: `
    <section class="chat card">
      <div class="log" #log role="log" aria-live="polite" [attr.aria-busy]="store.busy()">
        @for (m of store.messages(); track $index) {
          <div class="bubble" [class.me]="m.role === 'user'">
            @for (t of m.tools; track $index) { <p class="tool" [class]="t.status">{{ toolText(t.tool) }}@if (t.status === 'needs_approval') { <b>ينتظر موافقة موظف</b> }</p> }
            <p class="text">{{ m.text }}@if (m.state === 'writing') { <i class="caret"></i> }</p>
            @if (m.state === 'stopped') { <small class="muted">أوقفتَ الرد.</small> }
            @if (m.state === 'error') { <small class="error">لم يكتمل الرد.</small> }
            @if (m.state === 'done') {
              @for (s of m.sources; track s.index) {
                @if (m.cited.includes(s.index)) {
                  <details class="source"><summary>[{{ s.index }}] {{ s.title }} ← {{ s.heading }}</summary><p>{{ s.excerpt }}</p></details>
                }
              }
            }
          </div>
        } @empty {
          <div class="start"><h1>كيف أساعدك؟</h1>
            <div class="row">@for (q of examples; track q) { <button class="ghost" type="button" (click)="store.ask(q)">{{ q }}</button> }</div>
          </div>
        }
      </div>
      <form class="row" (ngSubmit)="send()">
        <input name="q" maxlength="1000" autocomplete="off" placeholder="اكتب سؤالك" aria-label="سؤالك للمساعد" [(ngModel)]="question">
        @if (store.busy()) { <button type="button" class="ghost" (click)="store.stop()">إيقاف</button> }
        @else { <button type="submit">إرسال</button> }
      </form>
    </section>
  `,
})
export class AssistantPage {
  protected readonly store = inject(AssistantStore);
  protected readonly toolText = toolText;
  protected readonly examples = ['كم مدة إرجاع المنتج؟', 'أين طلبي رقم 1002؟', 'أريد استرداد مبلغ الطلب 1003'];
  protected question = '';
  private readonly log = viewChild.required<ElementRef<HTMLElement>>('log');

  constructor() {
    effect(() => {
      this.store.messages(); // run again after every new word
      queueMicrotask(() => { const box = this.log().nativeElement; box.scrollTop = box.scrollHeight; });
    });
  }

  protected send(): void {
    const question = this.question;
    this.question = '';
    void this.store.ask(question);
  }
}
