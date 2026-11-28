import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';

/** หมายเลขหน้าที่แสดง — หน้าแรก หน้าสุดท้าย และหน้ารอบหน้าปัจจุบัน (ช่องว่างแทนด้วย null) */
export function pageWindow(page: number, pageCount: number): (number | null)[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const keep = new Set([1, pageCount, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pageCount));
  const out: (number | null)[] = [];
  [...keep].sort((a, b) => a - b).forEach((p, i, arr) => {
    if (i > 0 && p - arr[i - 1] > 1) out.push(null);
    out.push(p);
  });
  return out;
}

/**
 * ตัวแบ่งหน้า — รับหน้าปัจจุบัน (เริ่มที่ 1) และจำนวนหน้าจากผลการค้นหา
 * ไม่ถือ State เอง เพื่อให้ใช้กับ Server-side Pagination ได้ (หน้าเก็บใน URL / ส่งเป็นพารามิเตอร์ของ API)
 */
export function Pagination({ page, pageCount, onChange, className }: { page: number; pageCount: number; onChange: (page: number) => void; className?: string }) {
  if (pageCount <= 1) return null;
  const btn = 'grid h-10 min-w-10 place-items-center rounded-xl px-2 text-sm font-medium disabled:opacity-40';
  return (
    <nav aria-label="แบ่งหน้าผลการค้นหา" className={cn('flex flex-wrap items-center justify-center gap-1', className)} data-testid="pagination">
      <button type="button" className={cn(btn, 'border border-line hover:bg-bg')} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="หน้าก่อนหน้า">
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pageWindow(page, pageCount).map((p, i) =>
        p === null ? (
          <span key={`gap-${i}`} className="px-1 text-ink-soft" aria-hidden>
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-label={`หน้า ${p}`}
            aria-current={p === page ? 'page' : undefined}
            className={cn(btn, p === page ? 'bg-primary text-white' : 'border border-line text-ink hover:bg-bg')}
          >
            {p}
          </button>
        ),
      )}
      <button type="button" className={cn(btn, 'border border-line hover:bg-bg')} disabled={page >= pageCount} onClick={() => onChange(page + 1)} aria-label="หน้าถัดไป">
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
