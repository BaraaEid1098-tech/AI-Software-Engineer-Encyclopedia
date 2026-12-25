import { Injectable, inject, signal } from '@angular/core';
import { Source } from './models';
import { SessionStore } from './session';
import { createEventParser } from './sse';

export interface ToolStep { tool: string; status: string; summary: string; }
export interface ChatMessage {
  role: 'user' | 'assistant'; text: string; sources: Source[]; tools: ToolStep[]; cited: number[];
  state: 'writing' | 'done' | 'stopped' | 'error';
}

const TOOL_TEXT: Record<string, string> = {
  search_policies: 'البحث في السياسات', get_order_status: 'قراءة حالة الطلب',
  create_support_ticket: 'فتح تذكرة', request_refund: 'طلب استرداد',
};
export const toolText = (name: string) => TOOL_TEXT[name] ?? name;

@Injectable({ providedIn: 'root' })
export class AssistantStore {
  private readonly session = inject(SessionStore);
  private readonly list = signal<ChatMessage[]>([]);
  private conversationId: string | null = null;
  private running: AbortController | null = null;

  readonly messages = this.list.asReadonly();
  readonly busy = signal(false);

  async ask(question: string): Promise<void> {
    if (this.busy() || !question.trim()) return;
    const empty = { sources: [], tools: [], cited: [] };
    this.list.update((all) => [...all, { role: 'user', text: question, state: 'done', ...empty }, { role: 'assistant', text: '', state: 'writing', ...empty }]);
    this.busy.set(true);
    this.running = new AbortController();
    try {
      // EventSource can only send GET without headers, so we read the stream with fetch.
      let reply = await this.send(question, this.running.signal);
      if (reply.status === 401 && (await this.session.refresh())) reply = await this.send(question, this.running.signal);
      if (!reply.ok || !reply.body) {
        const problem = await reply.json().catch(() => null);
        this.patch({ state: 'error', text: problem?.title ?? 'تعذر الاتصال بالمساعد.' });
        return;
      }
      const parse = createEventParser();
      const reader = reply.body.pipeThrough(new TextDecoderStream()).getReader();
      for (let part = await reader.read(); !part.done; part = await reader.read()) {
        for (const event of parse(part.value)) this.apply(event.name, event.data);
      }
      if (this.last().state === 'writing') this.patch({ state: 'error' }); // the stream ended without "done"
    } catch {
      this.patch({ state: this.running.signal.aborted ? 'stopped' : 'error' });
    } finally {
      this.busy.set(false);
      this.running = null;
    }
  }

  stop(): void { this.running?.abort(); }

  clear(): void { this.stop(); this.list.set([]); this.conversationId = null; }

  private send(question: string, signal: AbortSignal): Promise<Response> {
    return fetch('/api/v1/ai/ask', {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.session.token}` },
      body: JSON.stringify({ question, conversationId: this.conversationId }),
    });
  }

  private apply(name: string, data: any): void {
    const message = this.last();
    switch (name) {
      case 'started': this.conversationId = data.conversationId; break;
      case 'sources': this.patch({ sources: data.items }); break;
      case 'token': this.patch({ text: message.text + data.text }); break;
      case 'tool': this.patch({ tools: [...message.tools.filter((t) => t.status !== 'running'), data] }); break;
      case 'done': this.patch({ state: 'done', cited: data.citations }); break;
      case 'error': this.patch({ state: 'error', text: message.text || data.message }); break;
    }
  }

  private last(): ChatMessage { return this.list().at(-1)!; }

  private patch(change: Partial<ChatMessage>): void {
    this.list.update((all) => [...all.slice(0, -1), { ...all.at(-1)!, ...change }]);
  }
}
