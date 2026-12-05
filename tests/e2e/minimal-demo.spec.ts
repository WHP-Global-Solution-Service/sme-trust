import { DEMO_TITLE, demoState, expect, expectDemoTitle, expectStep, fresh, next, nextBtn, open, panel, test } from './helpers';
import { playConsumer } from './flows';

/** Web Demo แบบเรียบง่าย — หน้าแรกเห็นเพียง 2 ตัวเลือก (ผู้ประกอบการ / ผู้บริโภค) และระหว่างสาธิตไม่มีเมนูรบกวน */

const HIDDEN_FROM_DEMO = /Scenario|Full Journey|\b9[AB]\b|เจ้าหน้าที่|ผู้ดูแลระบบ|Admin|Officer|AI|Exception|อุทธรณ์|ร้องเรียน|กรณีพิเศษ|Certification Level|Demo Mode/;

test('หน้าแรกและหน้า Demo: เพียง 2 ตัวเลือก · ข้อความ Prototype · ไม่มีเมนู/Scenario/ฟังก์ชันรอง', async ({ page }) => {
  await fresh(page);
  for (const path of ['/', '/demo']) {
    await open(page, path);
    await expect(page.getByRole('heading', { level: 1, name: 'SME Trust' })).toBeVisible();
    await expect(page.getByText('แพลตฟอร์มตรวจสอบข้อมูลและประเมินความน่าเชื่อถือของร้านค้า')).toBeVisible();
    await expect(page.getByText('เลือกวิธีทดลองใช้งาน')).toBeVisible();
    const choices = page.locator('[data-choice]');
    await expect(choices).toHaveCount(2);
    await expect(choices.nth(0)).toContainText('ผู้ประกอบการ');
    await expect(choices.nth(0)).toContainText('ลงทะเบียนร้านค้า เชื่อมข้อมูล และดูผลประเมินความน่าเชื่อถือ');
    await expect(choices.nth(1)).toContainText('ผู้บริโภค');
    await expect(choices.nth(1)).toContainText('ค้นหาร้านค้า ตรวจสอบข้อมูล และดูระดับความน่าเชื่อถือ');
    // ปุ่มทดลองใช้งานมีเพียง 2 ปุ่ม (ไม่มี CTA ซ้ำ) · ไม่มี Sidebar / เมนูหลักของแอป
    await expect(page.getByRole('button', { name: /^ทดลองใช้งาน/ })).toHaveCount(2);
    await expect(page.locator('main button')).toHaveCount(2);
    await expect(page.getByRole('navigation', { name: 'เมนูหลัก' })).toHaveCount(0);
    await expect(page.getByTestId('prototype-note')).toContainText('ข้อมูลจำลอง');
    const text = await page.locator('main').innerText();
    expect(text.replace('ฟังก์ชันทั้งหมดของระบบ (สำหรับทีมงาน)', '')).not.toMatch(HIDDEN_FROM_DEMO);
  }
});

test('ผู้ประกอบการ: ประเภทผู้ประกอบการและแนวทางเอกสารยืนยันตัวตน · ระหว่างสาธิตไม่มี Sidebar · บอกสิ่งที่ต้องทำและผลลัพธ์', async ({ page }) => {
  await fresh(page);
  await page.getByTestId('choose-merchant').click();
  await expectDemoTitle(page, 's9a');
  await expectStep(page, 1);
  const m = page.locator('main');
  // Navigation ระหว่าง Demo: ชื่อกระบวนการ · Progress · ย้อนกลับ/ถัดไป · กลับหน้า Demo — ไม่มี Sidebar / Demo Mode / แจ้งเตือน
  await expect(panel(page).getByTestId('demo-title')).toHaveText(DEMO_TITLE.s9a);
  await expect(panel(page).getByRole('progressbar')).toBeVisible();
  await expect(panel(page).locator('[data-demo="back"]')).toBeVisible();
  await expect(page.getByTestId('demo-focus-header')).toContainText('โหมดสาธิต');
  await expect(page.getByRole('link', { name: 'หน้า Demo' }).first()).toBeVisible();
  await expect(page.locator('aside:not([aria-label="ตัวควบคุมการสาธิต"]) nav')).toBeHidden();
  await expect(page.getByRole('button', { name: /Demo Mode/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /การแจ้งเตือน/ })).toHaveCount(0);
  await expect(panel(page)).not.toContainText(/Merchant M-|Application APP-|Connection /);
  await expect(panel(page).getByTestId('step-instruction')).toContainText('สิ่งที่ต้องทำ');
  await expect(panel(page).getByTestId('step-result')).toContainText('ผลลัพธ์');
  // ขั้นเลือกประเภท/วิธีกรอกข้อมูล: มีปุ่มถัดไปเพียงที่แถบสาธิต — แบบฟอร์มไม่มีปุ่มที่พาออกนอกเส้นทาง
  await expect(m.getByTestId('guided-entry-note')).toBeVisible();
  for (const name of ['ถัดไป', 'ยกเลิก', 'เติมข้อมูลตัวอย่าง', 'บันทึกฉบับร่าง']) await expect(m.getByRole('button', { name, exact: true })).toHaveCount(0);
  // ต้องเลือกประเภทก่อนไปต่อ · เอกสารยืนยันตัวตนตามประเภท · ไม่ใช้เป็นรหัสร้าน · ไม่ต้องกรอกเลขจริง
  await expect(nextBtn(page)).toBeDisabled();
  const guide = m.getByTestId('unique-id-guide');
  await m.locator('[data-operator-type="foreign"]').click();
  await expect(guide).toContainText('หนังสือเดินทาง (Passport) และประเทศที่ออกเอกสาร');
  await m.locator('[data-operator-type="juristic"]').click();
  await expect(guide).toContainText('เลขทะเบียนนิติบุคคล 13 หลัก');
  await m.locator('[data-operator-type="thai"]').click();
  await expect(guide).toContainText('เลขประจำตัวประชาชน 13 หลัก');
  await expect(guide).toContainText('ไม่ใช้เป็นรหัสร้านค้า');
  await expect(guide).toContainText('หน้าสาธารณะไม่แสดงเลขเอกสาร');
  await expect(m.locator('[data-operator-type="thai"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(m.locator('input')).toHaveCount(0); // ไม่มีช่องกรอกเลขเอกสารในขั้นนี้
  await next(page);
  await expectStep(page, 2);
  // เลือก "กรอกข้อมูลด้วยตนเอง" → อธิบายและเปิดการสาธิตแบบกรอกเองได้ (ไม่ค้าง)
  await m.getByRole('button', { name: /B\. กรอกข้อมูลด้วยตนเอง/ }).click();
  const blocked = panel(page).getByTestId('gate-blocked');
  await expect(blocked).toContainText('กรอกข้อมูลด้วยตนเอง');
  await expect(blocked.getByRole('button', { name: new RegExp(DEMO_TITLE.s9b) })).toBeVisible();
  // หรือเลือกเชื่อม Marketplace แล้วไปต่อได้ทันที
  await m.getByRole('button', { name: /A\. เชื่อมต่อร้านค้าจาก Marketplace/ }).click();
  await expect(page).toHaveURL(/\/m\/register-shop\/marketplace$/);
  await expect(blocked).toHaveCount(0);
  await expect(nextBtn(page)).toBeEnabled();
  // กลับหน้า Demo ได้ และกลับมาทำต่อที่ขั้นเดิม
  await page.getByTestId('demo-focus-header').locator('..').getByRole('link', { name: 'หน้า Demo' }).click();
  await expect(page).toHaveURL(/\/demo$/);
  await page.getByTestId('demo-resume').getByRole('button', { name: 'ทำต่อ' }).click();
  await expectStep(page, 2);
});

test('ผู้ประกอบการ: เลือก "ชาวต่างชาติ" → แบบฟอร์มลงทะเบียนเดิมใช้เอกสาร Passport (หลังนำเข้าข้อมูล Marketplace)', async ({ page }) => {
  test.setTimeout(240_000);
  await fresh(page);
  await page.getByTestId('choose-merchant').click();
  const m = page.locator('main');
  await m.locator('[data-operator-type="foreign"]').click();
  await next(page);
  await m.getByRole('button', { name: /A\. เชื่อมต่อร้านค้าจาก Marketplace/ }).click();
  await next(page);
  await m.getByRole('radio', { name: 'Shopee (จำลอง)' }).click();
  await m.getByRole('button', { name: 'ถัดไป' }).click();
  await m.getByLabel(/ข้าพเจ้าอนุญาต/).check();
  await m.getByRole('button', { name: 'อนุญาต (จำลอง)' }).click();
  await next(page);
  await m.getByRole('radiogroup', { name: 'ร้านค้าในบัญชี' }).getByRole('radio').nth(1).click();
  await m.getByRole('button', { name: 'ดูตัวอย่างข้อมูล' }).click();
  await next(page);
  await m.getByRole('button', { name: 'ยืนยันนำเข้าข้อมูล' }).click();
  await expect(page).toHaveURL(/\/m\/register-shop\?from=import$/);
  const draft = await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('smetrust:v2:session') ?? '{}').state;
    return s.shopDrafts?.[s.operatorId]?.data;
  });
  expect([draft.businessType, draft.identityDocType]).toEqual(['individual', 'passport']);
  // ไม่มีเลขเอกสารยืนยันตัวตนถูกเก็บในฉบับร่าง
  expect(JSON.stringify(draft)).not.toMatch(/\b\d{13}\b/);
});

test('ผู้บริโภค: ค้นหา · ตัวกรองหมวดหมู่และจังหวัด · Empty State · แบ่งหน้า · เปิดร้าน · Trust Band/Badge · จบการสาธิต', async ({ page }) => {
  test.setTimeout(300_000);
  await fresh(page);
  const { badge } = await playConsumer(page, async (where) => {
    // ระหว่างสาธิตผู้บริโภค: ไม่มีปุ่มพาออกไปฟังก์ชันรอง (ร้องเรียน / QR)
    if (where.startsWith('ขั้น 1')) {
      await expect(page.locator('main').getByRole('link', { name: 'แจ้งปัญหาการซื้อขาย' })).toHaveCount(0);
      await expect(page.getByTestId('demo-focus-header')).toContainText('ผู้บริโภค');
    }
    if (where.startsWith('ขั้น 5')) await expect(page.locator('main').getByRole('link', { name: /แจ้งปัญหา/ })).toHaveCount(0);
  });
  expect(badge, 'ร้านที่เลือกมีผลประเมินจากข้อมูลตั้งต้น').toBeTruthy();
  expect((await demoState(page)).completed).toContain('c1');
});

test('หน้าค้นหาร้านค้า (นอกการสาธิต): เงื่อนไขอยู่ใน URL · เปิดลิงก์ตรงได้ · หน้าเกินจำนวนปรับเป็นหน้าสุดท้าย', async ({ page }) => {
  await fresh(page);
  await open(page, '/check?cat=' + encodeURIComponent('ความงามและสุขภาพ') + '&prov=' + encodeURIComponent('กรุงเทพมหานคร'));
  await expect(page.locator('main').getByTestId('results-summary')).toContainText('พบ 3 ร้าน · แสดง 1–3 · หน้า 1/1');
  await expect(page.locator('main').getByTestId('pagination')).toHaveCount(0);
  await open(page, '/check?page=99');
  await expect(page.locator('main').getByTestId('results-summary')).toContainText(/หน้า 2\/2/);
  await open(page, '/check?q=' + encodeURIComponent('ไม่มีร้านนี้แน่นอน'));
  await expect(page.locator('main').getByTestId('search-empty')).toBeVisible();
});

test('ฟังก์ชันรองยังอยู่ครบ: หน้าฟังก์ชันทั้งหมด (สำหรับทีมงาน) · หน้าเกี่ยวกับ SME Trust · เมนูตามบทบาทนอกการสาธิต', async ({ page }) => {
  await fresh(page);
  await page.getByTestId('all-functions-link').click();
  await expect(page).toHaveURL(/\/demo\/all$/);
  await expect(page.getByTestId('case-card')).toHaveCount(3);
  await expect(page.getByRole('button', { name: /Demo Mode/ })).toBeVisible();
  await open(page, '/');
  await page.getByRole('link', { name: 'เกี่ยวกับ SME Trust' }).click();
  await expect(page).toHaveURL(/\/about$/);
  await page.getByTestId('about-try').click();
  await expect(page.locator('[data-choice]')).toHaveCount(2);
  // นอกการสาธิต: เจ้าหน้าที่ยังเข้าคิวงานผ่านเมนูตามสิทธิ์ได้
  await page.evaluate(() => localStorage.setItem('smetrust:v2:session', JSON.stringify({ state: { role: 'officer', officerId: 'OF-001', consumerId: 'CS-001', shopDrafts: {} }, version: 1 })));
  await open(page, '/o');
  await expect(page.getByRole('navigation').getByRole('link', { name: /Exception|กรณียกเว้น/ }).first()).toBeVisible();
});
