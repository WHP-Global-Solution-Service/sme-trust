import { useRef, useState } from 'react';
import { FileText, Image as ImageIcon, Info, Paperclip, Plus, Trash2 } from 'lucide-react';
import type { MockDocument } from '@/types';
import { nowISO, uid } from '@/utils/id';
import { acceptAttr, admitFiles, fileCategory, fmtMb, policyLines, usage, type UploadPolicy } from '@/utils/uploadPolicy';

/**
 * การอัปโหลดไฟล์แบบจำลอง — อ่านเฉพาะชื่อและขนาดไฟล์บน Browser
 * ไม่อ่านเนื้อหาไฟล์ และไม่ส่งไฟล์ไปยัง Server ใด ๆ
 */
export function MockUpload({ value, onChange, kinds, max = 5, policy }: { value: MockDocument[]; onChange: (v: MockDocument[]) => void; kinds?: string[]; max?: number; /** จำกัดชนิด ขนาด จำนวน และขนาดรวมของไฟล์ — ไม่ระบุ = จำกัดเฉพาะจำนวนรวม (max) */ policy?: UploadPolicy }) {
  const ref = useRef<HTMLInputElement>(null);
  const kindList = kinds ?? ['เอกสารประกอบ'];
  const [rejected, setRejected] = useState<{ name: string; reason: string }[]>([]);
  const used = policy ? usage(value, policy) : undefined;
  const docsFull = !!policy && !!used && used.document >= policy.document.maxFiles;

  /** รับไฟล์ตามนโยบาย (ถ้ามี) และแจ้งไฟล์ที่ไม่รับพร้อมเหตุผล */
  const add = (incoming: MockDocument[]) => {
    if (!policy) {
      onChange([...value, ...incoming.slice(0, Math.max(0, max - value.length))]);
      return;
    }
    const r = admitFiles(value, incoming, policy);
    setRejected(r.rejected);
    if (r.accepted.length) onChange([...value, ...r.accepted]);
  };
  const addSample = (kind: string) => add([{ id: uid('doc'), name: `${kind} (ตัวอย่างจำลอง).pdf`, kind, sizeKb: 180 + Math.round(Math.random() * 600), addedAt: nowISO() }]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {kindList.map((k) => (
          <button key={k} type="button" onClick={() => addSample(k)} disabled={docsFull} title={docsFull ? `แนบ${policy!.document.label}ครบ ${policy!.document.maxFiles} ไฟล์แล้ว` : undefined} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-primary/40 bg-primary-50/50 px-3 text-sm text-primary hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-50">
            <Plus className="h-4 w-4" />
            {k}
          </button>
        ))}
        <button type="button" onClick={() => ref.current?.click()} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-sm text-ink hover:bg-bg">
          <Paperclip className="h-4 w-4" />
          เลือกไฟล์จากเครื่อง (จำลอง)
        </button>
        <input
          ref={ref}
          type="file"
          multiple
          accept={policy ? acceptAttr(policy) : undefined}
          className="hidden"
          data-testid="upload-input"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            add(files.map((f) => ({ id: uid('doc'), name: f.name, kind: kindList[0], sizeKb: Math.max(1, Math.round(f.size / 1024)), addedAt: nowISO() })));
            e.target.value = '';
          }}
        />
      </div>
      {policy && used && (
        <div className="rounded-xl border border-line bg-bg px-3 py-2 text-xs text-ink" data-testid="upload-policy">
          <p className="flex items-center gap-1.5 font-semibold">
            <Info className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
            ข้อกำหนดไฟล์แนบ
          </p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-ink-soft">
            {policyLines(policy).map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <p className="mt-1.5 font-medium" data-testid="upload-usage" aria-live="polite">
            ใช้ไปแล้ว: {policy.image.label} {used.image}/{policy.image.maxFiles} · {policy.document.label} {used.document}/{policy.document.maxFiles} · รวม {fmtMb(used.totalKb)} / {policy.totalMaxMb} MB
          </p>
        </div>
      )}
      {rejected.length > 0 && (
        <div role="alert" className="rounded-xl border border-error/30 bg-error-50 px-3 py-2 text-xs text-ink" data-testid="upload-rejected">
          <p className="font-semibold text-error">ไม่ได้แนบ {rejected.length} ไฟล์</p>
          <ul className="mt-1 space-y-0.5">
            {rejected.map((x, i) => (
              <li key={`${x.name}-${i}`}>
                <span className="font-medium">{x.name}</span> — {x.reason}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-xs text-ink-soft">ระบบสาธิตเก็บเฉพาะชื่อไฟล์ไว้ในเบราว์เซอร์ ไม่อัปโหลดไฟล์ไปที่ใด กรุณาอย่าใช้เอกสารจริง</p>
      {value.length > 0 && (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {value.map((d) => (
            <li key={d.id} className="flex items-center gap-3 px-3 py-2">
              {policy && fileCategory(d.name, policy) === 'image' ? <ImageIcon className="h-5 w-5 shrink-0 text-primary" /> : <FileText className="h-5 w-5 shrink-0 text-primary" />}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-ink">{d.name}</p>
                <p className="text-xs text-ink-soft">
                  {d.kind} · {d.sizeKb} KB
                </p>
              </div>
              <button type="button" onClick={() => {
                  onChange(value.filter((x) => x.id !== d.id));
                  setRejected([]);
                }} className="grid h-8 w-8 place-items-center rounded-lg text-ink-soft hover:bg-error-50 hover:text-error" aria-label="ลบไฟล์">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function DocList({ docs }: { docs: MockDocument[] }) {
  if (!docs.length) return <p className="text-sm text-ink-soft">ไม่มีเอกสารแนบ</p>;
  return (
    <ul className="space-y-1.5">
      {docs.map((d) => (
        <li key={d.id} className="flex items-center gap-2 rounded-lg bg-bg px-3 py-2 text-sm">
          <FileText className="h-4 w-4 shrink-0 text-primary" />
          <span className="min-w-0 flex-1 truncate">{d.name}</span>
          <span className="shrink-0 text-xs text-ink-soft">{d.sizeKb} KB</span>
        </li>
      ))}
    </ul>
  );
}
