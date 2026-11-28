import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageSquareWarning, QrCode, RotateCcw, Search, ShieldCheck } from 'lucide-react';
import { BUSINESS_CATEGORIES, PROVINCES } from '@/constants/labels';
import { Badge, Button, Card, LinkButton, SectionTitle, SkeletonList } from '@/components/common/ui';
import { Pagination } from '@/components/common/Pagination';
import { VerdictBadge } from '@/components/common/Trust';
import { VERDICTS, type VerdictKey } from '@/utils/trust';
import { Input, Select } from '@/components/forms/Field';
import { reportDemo } from '@/stores/demo';
import { useDemoActive } from '@/components/layout/DemoController';
import { MerchantCard, NotFoundExplain, VERDICT_FILTERS, searchMerchants, usePublicMerchants } from './shared';

/** จำนวนร้านต่อหน้า */
export const CHECK_PAGE_SIZE = 6;

/** ชื่อพารามิเตอร์ใน URL — เงื่อนไขค้นหาทั้งหมดอยู่ใน URL (แชร์ลิงก์ได้ · ย้อนกลับได้ · ส่งต่อเป็นพารามิเตอร์ของ API ในอนาคต) */
const P = { q: 'q', category: 'cat', province: 'prov', status: 'status', page: 'page' } as const;

/** ค้นหาและตรวจสอบร้านค้า (ไม่ต้องเข้าสู่ระบบ) — ค้นหาด้วยชื่อ · กรองหมวดหมู่/จังหวัด/สถานะ · แบ่งหน้า */
export default function CheckPage() {
  const [params, setParams] = useSearchParams();
  const all = usePublicMerchants();
  const demoActive = useDemoActive();
  const query = params.get(P.q) ?? '';
  const category = params.get(P.category) ?? '';
  const province = params.get(P.province) ?? '';
  const status = params.get(P.status) ?? '';
  const [q, setQ] = useState(query);
  const res = searchMerchants(all, { q: query, category, province, status }, Number(params.get(P.page) ?? 1), CHECK_PAGE_SIZE);
  const hasCriteria = !!(query || category || province || status);

  useEffect(() => setQ(query), [query]);

  /** เปลี่ยนเงื่อนไขค้นหา — ค่าว่างลบออกจาก URL · เปลี่ยนคำค้นหรือตัวกรองแล้วกลับไปหน้าแรกเสมอ */
  const update = (patch: Partial<Record<keyof typeof P, string>>) => {
    const next = new URLSearchParams(params);
    (Object.keys(patch) as (keyof typeof P)[]).forEach((k) => (patch[k] ? next.set(P[k], patch[k]!) : next.delete(P[k])));
    if (!('page' in patch)) next.delete(P.page);
    setParams(next);
  };
  const clearAll = () => {
    setQ('');
    setParams(new URLSearchParams());
  };

  // Skeleton Loading จำลองเมื่อเงื่อนไขเปลี่ยน — คำนวณใน Render เดียวกัน (ไม่แสดงผลลัพธ์ชั่วขณะก่อน Skeleton)
  const criteriaKey = [query, category, province, status].join('|');
  const [settledKey, setSettledKey] = useState(criteriaKey);
  const loading = criteriaKey !== settledKey;
  useEffect(() => {
    if (criteriaKey === settledKey) return;
    const t = setTimeout(() => setSettledKey(criteriaKey), 300);
    return () => clearTimeout(t);
  }, [criteriaKey, settledKey]);

  // สัญญาณสำหรับการสาธิตผู้บริโภค (ขั้นค้นหา · ตัวกรอง · แบ่งหน้า)
  useEffect(() => {
    reportDemo('check.q', query);
    reportDemo('check.filtered', !!(category || province));
    reportDemo('check.page', res.page);
    reportDemo('check.url', params.toString() ? `?${params.toString()}` : '');
  }, [query, category, province, res.page, params]);

  return (
    <div>
      <section className="mb-5 rounded-2xl bg-primary p-5 text-white sm:p-8">
        <ShieldCheck className="h-9 w-9" />
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">ตรวจสอบร้านค้าก่อนซื้อ</h1>
        <p className="mt-1 text-white/80">ค้นหาร้านค้าออนไลน์เพื่อดูสถานะการยืนยันตัวตน ผลประเมินความน่าเชื่อถือ และการรับรอง (ข้อมูลสาธิต)</p>
        <form
          className="mt-4 flex flex-col gap-2 sm:flex-row"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            update({ q: q.trim() });
          }}
        >
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ชื่อร้าน ชื่อเพจ หรือหมวดสินค้า" aria-label="ค้นหาร้านค้า" className="border-0 text-ink" />
          <Button type="submit" size="md" icon={Search} variant="inverse" className="shrink-0">
            ค้นหา
          </Button>
        </form>
        {!demoActive && (
          <div className="mt-4 flex flex-wrap gap-2">
            <LinkButton to="/verify" size="sm" variant="inverseOutline" icon={QrCode}>
              สแกน QR ใบรับรอง
            </LinkButton>
            <LinkButton to="/report" size="sm" variant="inverseOutline" icon={MessageSquareWarning}>
              แจ้งปัญหาการซื้อขาย
            </LinkButton>
          </div>
        )}
      </section>

      <div className="mb-3 grid gap-2 sm:grid-cols-3" aria-label="ตัวกรอง">
        <Select value={category} onChange={(e) => update({ category: e.target.value })} aria-label="หมวดสินค้า">
          <option value="">ทุกหมวดสินค้า</option>
          {BUSINESS_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
        <Select value={province} onChange={(e) => update({ province: e.target.value })} aria-label="จังหวัด">
          <option value="">ทุกจังหวัด</option>
          {PROVINCES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </Select>
        <Select value={status} onChange={(e) => update({ status: e.target.value })} aria-label="สถานะการรับรอง">
          {VERDICT_FILTERS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </Select>
      </div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-soft" data-testid="results-summary" aria-live="polite">
          {loading
            ? 'กำลังค้นหา...'
            : res.total
              ? `${query ? `ผลการค้นหา "${query}": ` : hasCriteria ? '' : 'ร้านค้าทั้งหมด: '}พบ ${res.total} ร้าน · แสดง ${res.from}–${res.to} · หน้า ${res.page}/${res.pageCount}`
              : `${query ? `ผลการค้นหา "${query}": ` : ''}ไม่พบร้านค้า`}
        </p>
        {hasCriteria && (
          <Button size="sm" variant="ghost" icon={RotateCcw} onClick={clearAll} data-testid="clear-search">
            ล้างการค้นหาและตัวกรอง
          </Button>
        )}
      </div>
      {loading ? (
        <Card>
          <SkeletonList rows={3} />
        </Card>
      ) : res.total ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="search-results">
            {res.items.map((x) => (
              <MerchantCard key={x.merchant.id} x={x} />
            ))}
          </div>
          <Pagination className="mt-4" page={res.page} pageCount={res.pageCount} onChange={(p) => update({ page: p > 1 ? String(p) : '' })} />
        </>
      ) : (
        <div data-testid="search-empty">
          <NotFoundExplain query={query} />
          {(category || province || status) && (
            <p className="mt-2 text-center text-sm text-ink-soft">ลองเปลี่ยนหรือล้างตัวกรอง เพื่อดูร้านค้าเพิ่มเติม</p>
          )}
        </div>
      )}

      <SectionTitle>วิธีอ่านผลการตรวจสอบ</SectionTitle>
      <Card className="divide-y divide-line">
        {(Object.keys(VERDICTS) as VerdictKey[])
          .filter((k) => k !== 'unverified')
          .map((k) => (
            <div key={k} className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-start sm:gap-4">
              <div className="shrink-0 sm:w-48">
                <VerdictBadge verdict={{ key: k, ...VERDICTS[k] }} size="sm" />
              </div>
              <p className="text-sm text-ink-soft">{VERDICTS[k].desc}</p>
            </div>
          ))}
        <div className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-start sm:gap-4">
          <div className="shrink-0 sm:w-48">
            <Badge tone="neutral">ไม่พบข้อมูล</Badge>
          </div>
          <p className="text-sm text-ink-soft">ไม่ได้หมายความว่าร้านค้ากระทำผิด อาจยังไม่ได้ลงทะเบียนกับระบบ ควรตรวจสอบข้อมูลผู้ขายก่อนซื้อ</p>
        </div>
      </Card>
    </div>
  );
}
