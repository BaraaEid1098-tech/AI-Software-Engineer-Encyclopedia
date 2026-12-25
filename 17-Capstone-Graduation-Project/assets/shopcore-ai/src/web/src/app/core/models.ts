export interface Session { accessToken: string; expiresInSeconds: number; name: string; role: 'customer' | 'agent' | 'admin'; }
export interface Product { id: string; sku: string; name: string; description: string; category: string; priceCents: number; stock: number; }
export interface Page<T> { items: T[]; nextCursor: string | null; }
export interface OrderLine { productId: string; name: string; quantity: number; unitPriceCents: number; }
export interface Order { id: string; number: number; status: OrderStatus; totalCents: number; createdAt: string; lines: OrderLine[]; }
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
export interface Approval { id: string; tool: string; summary: string; status: string; result: string | null; createdAt: string; }
export interface ShopDocument { id: string; title: string; status: 'queued' | 'indexed' | 'failed'; error: string | null; chunks: number; createdAt: string; }
export interface Usage {
  aiEnabled: boolean; tokenLimit: number; used: number; reserved: number; questions: number;
  abstained: number; failed: number; costUsd: number; p95FirstTokenMs: number | null;
}
export interface Source { index: number; documentId: string; title: string; heading: string; excerpt: string; score: number; }

export const STATUS_TEXT: Record<OrderStatus, string> = {
  pending: 'بانتظار الدفع', paid: 'مدفوع', shipped: 'في الطريق', delivered: 'تم التوصيل', cancelled: 'ملغى', refunded: 'تم الاسترداد',
};

/** The server sends { title, code }. Show its sentence, or a calm one when there is no connection. */
export function errorText(error: unknown): string {
  const body = (error as { error?: { title?: string } })?.error;
  return body?.title ?? 'تعذر الاتصال. تأكد من الشبكة وحاول مرة أخرى.';
}
