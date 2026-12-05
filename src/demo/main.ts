/**
 * หน้าเลือกวิธีทดลองใช้งาน — แสดงเพียง 2 กลุ่มผู้ใช้งาน (ไม่แสดงรหัสภายในแก่ผู้ใช้)
 * ผู้ประกอบการ = Scenario s9a · ผู้บริโภค = Scenario c1
 */
export const MERCHANT_DEMO_ID = 's9a';
export const CONSUMER_DEMO_ID = 'c1';
/** @deprecated ใช้ MERCHANT_DEMO_ID — คงไว้ให้โค้ดเดิมอ้างอิงได้ */
export const MAIN_JOURNEY_ID = MERCHANT_DEMO_ID;
export const MAIN_CTA_LABEL = 'ทดลองใช้งาน SME Trust ตั้งแต่ต้นจนจบ';

/** 2 ตัวเลือกบนหน้าเลือกวิธีทดลองใช้งาน */
export const DEMO_CHOICES = [
  { id: MERCHANT_DEMO_ID, who: 'ผู้ประกอบการ', desc: 'ลงทะเบียนร้านค้า เชื่อมข้อมูล และดูผลประเมินความน่าเชื่อถือ', testId: 'choose-merchant' },
  { id: CONSUMER_DEMO_ID, who: 'ผู้บริโภค', desc: 'ค้นหาร้านค้า ตรวจสอบข้อมูล และดูระดับความน่าเชื่อถือ', testId: 'choose-consumer' },
] as const;

/** กรณีพิเศษ — ไม่แสดงบนหน้าเลือกวิธีทดลองใช้งาน (เปิดได้จากหน้าฟังก์ชันทั้งหมดของระบบ) */
export const SPECIAL_CASE_IDS = ['s9b', 's15', 's6'] as const;
/** ฟังก์ชันอื่นของระบบที่ไม่อยู่ใน Demo หลัก (เรียงตามลำดับการใช้งาน) */
export const OTHER_DEMO_IDS = ['s1', 's2', 's4', 's5', 's7', 's8'] as const;
/** ลำดับการแสดงทั้งหมด (แผง Demo Mode และหน้าฟังก์ชันทั้งหมด): Demo หลัก → กรณีพิเศษ → ฟังก์ชันอื่น */
export const DEMO_GROUPS: { title: string; ids: readonly string[] }[] = [
  { title: 'Demo หลัก', ids: [MERCHANT_DEMO_ID, CONSUMER_DEMO_ID] },
  { title: 'กรณีพิเศษ', ids: SPECIAL_CASE_IDS },
  { title: 'ฟังก์ชันอื่นของระบบ', ids: OTHER_DEMO_IDS },
];
