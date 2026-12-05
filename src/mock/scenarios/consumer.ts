/**
 * การสาธิตผู้บริโภค — ค้นหาร้านค้า → กรอง → แบ่งหน้า → เลือกร้าน → ดูข้อมูลและความน่าเชื่อถือ
 * ใช้ข้อมูลร้านค้าตั้งต้นของระบบจำลองเท่านั้น (ไม่สร้างร้านหรือผลประเมินใหม่) · ทุกขั้นทำด้วยการคลิกในหน้าจอ
 */
import type { GateInput, ScenarioDef } from '@/demo/types';
import { useAssessmentBadgeStore, useMerchantStore } from '@/stores';
import { BADGE_STATUS } from '@/features/automation/labels';
import { BAND_LABEL } from '@/features/trust-assessment/labels';

const sig = (g: GateInput, k: string) => g.signals[k];
const str = (g: GateInput, k: string) => (typeof g.signals[k] === 'string' ? (g.signals[k] as string) : '');
const num = (g: GateInput, k: string) => (typeof g.signals[k] === 'number' ? (g.signals[k] as number) : -1);
const shopName = (id?: string) => useMerchantStore.getState().items.find((m) => m.id === id)?.shopName;
const badgeLine = (id?: string) => {
  const b = useAssessmentBadgeStore.getState().items.find((x) => x.merchantId === id);
  return b ? `${BAND_LABEL[b.band].label} · ${BADGE_STATUS[b.status].label}` : 'ยังไม่มีผลประเมินความน่าเชื่อถือ';
};
/** หน้าค้นหาพร้อมเงื่อนไขล่าสุด — ไปขั้นถัดไปโดยไม่ล้างผลการค้นหา */
const checkRoute = (c: { checkSearch?: string }) => `/check${c.checkSearch ?? ''}`;
const keepSearch = (g: GateInput) => ({ checkSearch: str(g, 'check.url') });

export const consumerScenarios: ScenarioDef[] = [
  {
    id: 'c1',
    no: 0,
    branch: true,
    title: 'ผู้บริโภคค้นหาและตรวจสอบร้านค้า',
    objective: 'ผู้บริโภคค้นหาร้านด้วยชื่อ กรองตามหมวดหมู่หรือพื้นที่ ดูผลลัพธ์แบบแบ่งหน้า แล้วเปิดดูข้อมูลและระดับความน่าเชื่อถือของร้าน',
    keyMessage: 'ตรวจสอบร้านค้าได้ก่อนซื้อ โดยไม่ต้องเข้าสู่ระบบ — เห็นผลตามข้อมูลจริงของระบบ ไม่ใช่คะแนนภายใน',
    audience: ['consumer'],
    duration: '≈ 3 นาที',
    caseNote: 'ใช้ข้อมูลร้านค้าจำลองที่มีอยู่ในระบบ — ผลประเมินและ Badge แสดงตามข้อมูลจริงของแต่ละร้าน',
    nextCta: 'กลับสู่ Demo',
    prepare: () => ({ consumerId: 'CS-001', operatorId: 'OP-001', officerId: 'OF-001' }),
    benefits: {
      sme: 'ร้านที่ลงทะเบียนและผ่านการประเมินถูกค้นพบได้ง่าย',
      consumer: 'ตรวจสอบร้านก่อนซื้อได้ในไม่กี่คลิก',
      ocpb: 'ผู้บริโภคมีข้อมูลประกอบการตัดสินใจ ลดความเสี่ยงจากร้านที่แอบอ้าง',
    },
    steps: [
      {
        id: 'c1-search',
        anyQuery: true,
        role: 'consumer',
        route: () => '/check',
        title: 'ค้นหาร้านค้าด้วยชื่อ',
        instruction: 'พิมพ์ชื่อร้านหรือบางส่วนของชื่อ เช่น "ผ้า" ในช่องค้นหา แล้วกด "ค้นหา"',
        result: 'ระบบแสดงร้านที่ชื่อตรงกับคำค้น พร้อมสถานะของแต่ละร้าน',
        gate: { check: (g) => str(g, 'check.q').trim().length > 0, hint: 'พิมพ์ชื่อร้านแล้วกด "ค้นหา"' },
        capture: keepSearch,
      },
      {
        id: 'c1-filter',
        anyQuery: true,
        role: 'consumer',
        route: checkRoute,
        title: 'กรองตามหมวดหมู่หรือจังหวัด',
        instruction: 'เลือกหมวดสินค้า หรือจังหวัด จากตัวกรองใต้ช่องค้นหา',
        tip: 'ตัวกรองทำงานกับข้อมูลร้านจริงในระบบจำลอง — ถ้าไม่พบร้านที่ตรงเงื่อนไข ระบบจะแนะนำให้ปรับตัวกรอง',
        result: 'รายการเหลือเฉพาะร้านที่ตรงเงื่อนไข และกลับไปแสดงหน้าแรกของผลการค้นหา',
        gate: { check: (g) => sig(g, 'check.filtered') === true, hint: 'เลือกหมวดสินค้าหรือจังหวัดอย่างน้อย 1 ตัวกรอง' },
        capture: keepSearch,
      },
      {
        id: 'c1-page',
        anyQuery: true,
        role: 'consumer',
        route: checkRoute,
        title: 'ดูผลลัพธ์แบบแบ่งหน้า',
        instruction: 'กด "ล้างการค้นหาและตัวกรอง" เพื่อดูร้านค้าทั้งหมด แล้วกดหมายเลขหน้า 2 หรือปุ่มหน้าถัดไปด้านล่างรายการ',
        result: 'ระบบแสดงจำนวนร้านทั้งหมด ช่วงรายการที่กำลังดู และหน้าปัจจุบัน',
        gate: { check: (g) => num(g, 'check.page') >= 2, hint: 'ไปที่หน้า 2 ของผลการค้นหา' },
        capture: keepSearch,
      },
      {
        id: 'c1-open',
        anyQuery: true,
        role: 'consumer',
        route: checkRoute,
        title: 'เลือกร้านค้า',
        instruction: 'กดการ์ดร้านค้าที่สนใจจากผลการค้นหา',
        result: 'เปิดหน้าข้อมูลร้านค้าที่เลือก',
        gate: { check: (g) => !!str(g, 'shop.view'), hint: 'กดการ์ดร้านค้า 1 ร้าน' },
        capture: (g) => ({ merchantId: str(g, 'shop.view') }),
      },
      {
        id: 'c1-shop',
        role: 'consumer',
        route: (c) => `/shop/${c.merchantId}`,
        title: 'ดูข้อมูลร้านค้าและความน่าเชื่อถือ',
        instruction: 'ดูสถานะการตรวจสอบ ผลประเมินความน่าเชื่อถือ (Trust Band) และสถานะ Assessment Badge ของร้าน',
        tip: 'Badge แสดงเฉพาะเมื่อร้านผ่านเงื่อนไขการแสดง — ร้านที่ข้อมูลยังไม่พอจะเห็นสถานะแทน Badge · หน้าสาธารณะไม่แสดงคะแนนภายในหรือเลขเอกสารยืนยันตัวตน',
        result: (c) => `${shopName(c.merchantId) ?? 'ร้านที่เลือก'}: ${badgeLine(c.merchantId)}`,
        nextLabel: 'จบการสาธิต',
      },
    ],
    summary: (c) =>
      c.merchantId
        ? [`ค้นหา กรอง และแบ่งหน้าผลการค้นหาจากร้านค้าจำลองในระบบ`, `เปิดดูร้าน "${shopName(c.merchantId)}" (${c.merchantId})`, `ผลที่ผู้บริโภคเห็น: ${badgeLine(c.merchantId)}`, 'ไม่มีการสร้างร้านค้าหรือผลประเมินใหม่ระหว่างการสาธิต']
        : ['ยังไม่ได้เปิดดูร้านค้าในการสาธิตนี้'],
  },
];
