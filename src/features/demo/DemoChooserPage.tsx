import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, FlaskConical, Play, Search, Store, type LucideIcon } from 'lucide-react';
import { confirmDialog } from '@/stores';
import { useDemoStore } from '@/stores/demo';
import { findScenario } from '@/mock/scenarios';
import { resumeDemo, startScenario } from '@/demo/controller';
import { CONSUMER_DEMO_ID, DEMO_CHOICES, MERCHANT_DEMO_ID } from '@/demo/main';
import { Button } from '@/components/common/ui';
import { DemoFrame } from './DemoFrame';

const ICON: Record<string, LucideIcon> = { [MERCHANT_DEMO_ID]: Store, [CONSUMER_DEMO_ID]: Search };

/**
 * หน้าเลือกวิธีทดลองใช้งาน (หน้าแรกของ Web Demo) — แสดงเพียง 2 กลุ่มผู้ใช้งาน แล้วเริ่มทดลองได้ทันที
 * ฟังก์ชันอื่นของระบบ (เจ้าหน้าที่ ผู้ดูแล กรณีพิเศษ AI) ยังอยู่ครบ — เปิดได้จากหน้าฟังก์ชันทั้งหมดของระบบ
 */
export default function DemoChooserPage() {
  const nav = useNavigate();
  const d = useDemoStore();
  const active = findScenario(d.activeScenario);
  const inProgress = !!active && (d.status === 'running' || d.status === 'paused');

  /** เริ่มทดลอง — ถ้ามีการสาธิตค้างอยู่หรือมีข้อมูลจากการเล่นครั้งก่อน ให้ยืนยันก่อนรีเซ็ต (ไม่ล้างแบบเงียบ) */
  const start = async (id: string) => {
    const sc = findScenario(id);
    if (!sc) return;
    const note = sc.replayNote?.();
    if (inProgress || note) {
      const r = await confirmDialog({
        title: `เริ่มทดลองใช้งาน?`,
        body: [inProgress ? `การสาธิตที่ค้างอยู่จะหยุด และข้อมูลสาธิตกลับเป็นค่าเริ่มต้น` : '', note ?? ''].filter(Boolean).join(' · '),
        confirmText: 'เริ่มตั้งแต่ต้น',
      });
      if (!r.ok) return;
    }
    startScenario(id, nav);
  };

  return (
    <DemoFrame>
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-ink sm:text-4xl">SME Trust</h1>
          <p className="mx-auto mt-2 max-w-xl text-ink-soft sm:text-lg">แพลตฟอร์มตรวจสอบข้อมูลและประเมินความน่าเชื่อถือของร้านค้า</p>
          <p className="mt-8 text-lg font-semibold text-ink" id="choose-heading">
            เลือกวิธีทดลองใช้งาน
          </p>
        </div>

        {inProgress && (
          <div className="mx-auto mt-4 flex max-w-2xl flex-col gap-3 rounded-2xl border border-primary/30 bg-primary-50 p-4 sm:flex-row sm:items-center" data-testid="demo-resume">
            <p className="flex-1 text-sm text-ink">
              {d.status === 'paused' ? 'หยุดไว้ที่' : 'กำลังทดลอง'} <b>{active!.title}</b> · ขั้นที่ {d.stepIndex + 1}/{active!.steps.length}
            </p>
            <Button variant="outline" icon={Play} onClick={() => resumeDemo(nav)}>
              ทำต่อ
            </Button>
          </div>
        )}

        <ul className="mt-6 grid gap-4 sm:grid-cols-2" aria-labelledby="choose-heading">
          {DEMO_CHOICES.map((c) => {
            const Icon = ICON[c.id];
            return (
              <li key={c.id} className="flex flex-col rounded-card border border-line bg-white p-6 shadow-card" data-choice={c.id}>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-50 text-primary">
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <h2 className="mt-4 text-xl font-bold text-ink">{c.who}</h2>
                <p className="mt-1 flex-1 text-ink-soft">{c.desc}</p>
                <Button size="lg" icon={ArrowRight} className="mt-6" onClick={() => void start(c.id)} data-testid={c.testId} aria-label={`ทดลองใช้งาน: ${c.who}`}>
                  ทดลองใช้งาน
                </Button>
              </li>
            );
          })}
        </ul>

        <p className="mx-auto mt-6 flex max-w-2xl items-start justify-center gap-2 rounded-xl bg-warning-50 px-4 py-3 text-center text-sm text-ink" data-testid="prototype-note">
          <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden />
          ระบบต้นแบบ (Prototype) ใช้ข้อมูลจำลองทั้งหมด — ไม่เชื่อมต่อ Marketplace หรือหน่วยงานจริง และผลประเมินไม่ใช่การรับรองทางการ
        </p>

        <nav className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-ink-soft" aria-label="ข้อมูลเพิ่มเติม">
          <Link to="/about" className="hover:text-primary hover:underline">
            เกี่ยวกับ SME Trust
          </Link>
          <Link to="/demo/all" className="hover:text-primary hover:underline" data-testid="all-functions-link">
            ฟังก์ชันทั้งหมดของระบบ (สำหรับทีมงาน)
          </Link>
        </nav>
      </main>
    </DemoFrame>
  );
}
