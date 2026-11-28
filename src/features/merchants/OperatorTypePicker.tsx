import { Building2, CheckCircle2, Globe2, ShieldCheck, User, type LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

export type OperatorType = 'thai' | 'foreign' | 'juristic';

/** ค่าที่ใช้กับแบบฟอร์มลงทะเบียนเดิม (รูปแบบธุรกิจ + ประเภทเอกสารยืนยันตัวตน) */
export interface RegistrantKind {
  businessType: 'individual' | 'juristic';
  identityDocType: 'id_card' | 'passport';
}

/**
 * ประเภทผู้ประกอบการและแนวทางระบุตัวตน (Unique ID) — ต้นแบบ UI ใช้ข้อมูลจำลอง
 * เลขเอกสารใช้ตรวจสอบตัวตนเท่านั้น: ไม่ใช้เป็นรหัสร้านค้าสาธารณะ ไม่แสดงเต็มบนหน้าสาธารณะ และไม่ต้องกรอกเลขจริงในต้นแบบนี้
 */
export const OPERATOR_TYPES: { v: OperatorType; icon: LucideIcon; t: string; d: string; doc: string; how: string; kind: RegistrantKind }[] = [
  {
    v: 'thai',
    icon: User,
    t: 'คนไทย',
    d: 'บุคคลธรรมดาสัญชาติไทย ร้านค้าออนไลน์ หรือผู้มีทะเบียนพาณิชย์',
    doc: 'เลขประจำตัวประชาชน 13 หลัก',
    how: 'ยืนยันตัวตนผ่าน e-KYC (จำลอง)',
    kind: { businessType: 'individual', identityDocType: 'id_card' },
  },
  {
    v: 'foreign',
    icon: Globe2,
    t: 'ชาวต่างชาติ',
    d: 'บุคคลธรรมดาที่ไม่ได้ถือสัญชาติไทย',
    doc: 'เลขหนังสือเดินทาง (Passport) และประเทศที่ออกเอกสาร',
    how: 'ตรวจสอบหนังสือเดินทางและประเทศที่ออกเอกสาร (จำลอง)',
    kind: { businessType: 'individual', identityDocType: 'passport' },
  },
  {
    v: 'juristic',
    icon: Building2,
    t: 'นิติบุคคล',
    d: 'บริษัท ห้างหุ้นส่วน ที่จดทะเบียนนิติบุคคล',
    doc: 'เลขทะเบียนนิติบุคคล 13 หลัก',
    how: 'ตรวจสอบกับข้อมูลทะเบียนนิติบุคคลและผู้มีอำนาจลงนาม (จำลอง)',
    kind: { businessType: 'juristic', identityDocType: 'id_card' },
  },
];

export const operatorTypeOf = (k: Partial<RegistrantKind>): OperatorType => (k.businessType === 'juristic' ? 'juristic' : k.identityDocType === 'passport' ? 'foreign' : 'thai');

export function OperatorTypePicker({ value, onChange }: { value: OperatorType; onChange: (t: OperatorType) => void }) {
  const sel = OPERATOR_TYPES.find((o) => o.v === value)!;
  return (
    <section aria-label="ประเภทผู้ประกอบการ" className="space-y-2" data-testid="operator-type">
      <p className="font-semibold text-ink">ประเภทผู้ประกอบการ</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {OPERATOR_TYPES.map((o) => (
          <button
            key={o.v}
            type="button"
            onClick={() => onChange(o.v)}
            aria-pressed={value === o.v}
            data-operator-type={o.v}
            className={cn('flex items-start gap-3 rounded-xl border-2 p-3 text-left sm:flex-col sm:gap-2', value === o.v ? 'border-primary bg-primary-50/50' : 'border-line hover:border-primary/30')}
          >
            <o.icon className="h-6 w-6 shrink-0 text-primary" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 font-semibold text-ink">
                {o.t}
                {value === o.v && <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" aria-hidden />}
              </span>
              <span className="block text-sm text-ink-soft">{o.d}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-line bg-bg p-3 text-sm" data-testid="unique-id-guide">
        <p className="flex items-center gap-1.5 font-semibold text-ink">
          <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden />
          เอกสารยืนยันตัวตนสำหรับ{sel.t}
        </p>
        <dl className="mt-2 grid gap-1 sm:grid-cols-[9rem_1fr]">
          <dt className="text-ink-soft">เอกสารที่ใช้</dt>
          <dd className="font-medium text-ink">{sel.doc}</dd>
          <dt className="text-ink-soft">วิธีตรวจสอบ</dt>
          <dd className="text-ink">{sel.how}</dd>
        </dl>
        <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-ink-soft">
          <li>ใช้ตรวจสอบตัวตนเท่านั้น — ไม่ใช้เป็นรหัสร้านค้า (ระบบออกรหัสร้านค้าแยกต่างหาก)</li>
          <li>หน้าสาธารณะไม่แสดงเลขเอกสาร</li>
          <li>ต้นแบบนี้ใช้ข้อมูลจำลอง — ไม่ต้องกรอกเลขเอกสารจริง และระบบไม่เก็บเลขเอกสาร</li>
        </ul>
      </div>
    </section>
  );
}
