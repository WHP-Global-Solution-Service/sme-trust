/**
 * นโยบายจำกัดไฟล์แนบ — ชนิด ขนาดต่อไฟล์ จำนวนสูงสุด และขนาดรวม
 * ใช้ตรวจก่อนรับไฟล์ (ระบบสาธิตเก็บเฉพาะชื่อและขนาดไฟล์ ไม่อัปโหลดเนื้อหา) — ค่าเดียวกันนี้ใช้กับ Backend ได้ในอนาคต
 */
export type FileCategory = 'image' | 'document';

export interface FileLimit {
  label: string;
  /** นามสกุลไฟล์ที่รับ (ตัวพิมพ์เล็ก ไม่มีจุด) */
  exts: string[];
  maxFiles: number;
  maxMb: number;
}

export interface UploadPolicy {
  image: FileLimit;
  document: FileLimit;
  /** ขนาดรวมของไฟล์แนบทั้งหมดในคำขอ */
  totalMaxMb: number;
}

/** การลงทะเบียนร้านค้า / ส่งเอกสารเพิ่มเติมของร้าน */
export const REGISTRATION_UPLOAD_POLICY: UploadPolicy = {
  image: { label: 'รูปภาพ', exts: ['jpg', 'jpeg', 'png', 'webp'], maxFiles: 5, maxMb: 5 },
  document: { label: 'เอกสาร', exts: ['pdf'], maxFiles: 5, maxMb: 10 },
  totalMaxMb: 30,
};

const KB_PER_MB = 1024;
const ext = (name: string) => (name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? '');

export function fileCategory(name: string, policy: UploadPolicy): FileCategory | undefined {
  const e = ext(name);
  if (policy.image.exts.includes(e)) return 'image';
  if (policy.document.exts.includes(e)) return 'document';
  return undefined;
}

export const fmtMb = (kb: number) => `${(kb / KB_PER_MB).toFixed(kb >= 10 * KB_PER_MB ? 0 : 1)} MB`;

export interface FileLike {
  name: string;
  sizeKb: number;
}

/** จำนวนไฟล์และขนาดรวมที่ใช้ไปแล้ว */
export function usage(files: FileLike[], policy: UploadPolicy) {
  const count = (c: FileCategory) => files.filter((f) => fileCategory(f.name, policy) === c).length;
  return { image: count('image'), document: count('document'), totalKb: files.reduce((s, f) => s + f.sizeKb, 0) };
}

/**
 * ตรวจไฟล์ที่เลือกใหม่ทีละไฟล์ตามลำดับ — รับไฟล์ที่ผ่านเงื่อนไข และอธิบายเหตุผลของไฟล์ที่ไม่รับ
 * (ชนิดไฟล์ · ขนาดต่อไฟล์ · จำนวนสูงสุดของแต่ละประเภท · ขนาดรวม)
 */
export function admitFiles<T extends FileLike>(existing: FileLike[], incoming: T[], policy: UploadPolicy): { accepted: T[]; rejected: { name: string; reason: string }[] } {
  const used = usage(existing, policy);
  const accepted: T[] = [];
  const rejected: { name: string; reason: string }[] = [];
  for (const f of incoming) {
    const cat = fileCategory(f.name, policy);
    if (!cat) {
      rejected.push({ name: f.name, reason: `ชนิดไฟล์ไม่รองรับ — รับเฉพาะ ${[...policy.image.exts, ...policy.document.exts].map((x) => x.toUpperCase()).join(' / ')}` });
      continue;
    }
    const lim = policy[cat];
    if (f.sizeKb > lim.maxMb * KB_PER_MB) {
      rejected.push({ name: f.name, reason: `${lim.label}ใหญ่เกิน ${lim.maxMb} MB (${fmtMb(f.sizeKb)})` });
      continue;
    }
    if (used[cat] >= lim.maxFiles) {
      rejected.push({ name: f.name, reason: `แนบ${lim.label}ได้สูงสุด ${lim.maxFiles} ไฟล์` });
      continue;
    }
    if (used.totalKb + f.sizeKb > policy.totalMaxMb * KB_PER_MB) {
      rejected.push({ name: f.name, reason: `ขนาดรวมของไฟล์แนบเกิน ${policy.totalMaxMb} MB` });
      continue;
    }
    used[cat] += 1;
    used.totalKb += f.sizeKb;
    accepted.push(f);
  }
  return { accepted, rejected };
}

/** ค่า accept ของ <input type="file"> */
export const acceptAttr = (policy: UploadPolicy) => [...policy.image.exts, ...policy.document.exts].map((e) => `.${e}`).join(',');

/** ข้อความกติกาที่แสดงให้ผู้ใช้เห็นก่อนเลือกไฟล์ */
export function policyLines(policy: UploadPolicy): string[] {
  const line = (l: FileLimit) => `${l.label} (${l.exts.filter((e) => e !== 'jpeg').map((e) => e.toUpperCase()).join(' / ')}) ไม่เกิน ${l.maxMb} MB ต่อไฟล์ · สูงสุด ${l.maxFiles} ไฟล์`;
  return [line(policy.image), line(policy.document), `ขนาดรวมทั้งหมดไม่เกิน ${policy.totalMaxMb} MB`];
}
