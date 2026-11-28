import type { Page } from '@playwright/test';
import { expect, fresh, open, test } from './helpers';

/** ลงทะเบียนร้านค้า — ขั้นเอกสาร: จำกัดชนิด ขนาด จำนวนรูปภาพ/เอกสาร และขนาดรวมของไฟล์แนบ */
const MB = 1024 * 1024;
const file = (name: string, bytes: number, mimeType = 'application/octet-stream') => ({ name, mimeType, buffer: Buffer.alloc(bytes) });

async function openDocumentStep(page: Page) {
  await fresh(page);
  // บัญชีตัวอย่างที่ยืนยันตัวตนแล้วและยังไม่มีร้าน
  await page.evaluate(() => localStorage.setItem('smetrust:v2:session', JSON.stringify({ state: { role: 'merchant', operatorId: 'OP-012', merchantLoggedIn: true, consumerId: 'CS-001', officerId: 'OF-001', shopDrafts: {} }, version: 1 })));
  await open(page, '/m/register-shop');
  const m = page.locator('main');
  await m.getByRole('button', { name: 'เติมข้อมูลตัวอย่าง' }).click(); // ไปขั้นตรวจสอบข้อมูล (แนบตัวอย่าง: เอกสาร PDF 1 ไฟล์ + รูปภาพ 1 รูป)
  await m.getByRole('button', { name: 'ย้อนกลับ', exact: true }).click();
  await expect(m.getByTestId('upload-policy')).toBeVisible();
  return m;
}

test('ขั้นแนบเอกสาร: แสดงข้อกำหนด · ไม่รับไฟล์ใหญ่เกิน/ชนิดไม่รองรับ · รูปภาพสูงสุด 5 รูป · นับแยกประเภท', async ({ page }) => {
  const m = await openDocumentStep(page);
  const policy = m.getByTestId('upload-policy');
  await expect(policy).toContainText('รูปภาพ (JPG / PNG / WEBP) ไม่เกิน 5 MB ต่อไฟล์ · สูงสุด 5 ไฟล์');
  await expect(policy).toContainText('เอกสาร (PDF) ไม่เกิน 10 MB ต่อไฟล์ · สูงสุด 5 ไฟล์');
  await expect(policy).toContainText('ขนาดรวมทั้งหมดไม่เกิน 30 MB');
  const input = m.getByTestId('upload-input');
  await expect(input).toHaveAttribute('accept', '.jpg,.jpeg,.png,.webp,.pdf');
  const usage = m.getByTestId('upload-usage');
  await expect(usage).toContainText('รูปภาพ 1/5 · เอกสาร 1/5');

  // รูปภาพ 1 MB ผ่าน · PNG 6 MB เกิน · .exe ไม่รองรับ · PDF 11 MB เกิน
  await input.setInputFiles([file('หน้าร้าน.jpg', 1 * MB, 'image/jpeg'), file('ป้ายร้าน.png', 6 * MB, 'image/png'), file('setup.exe', 2048), file('งบการเงิน.pdf', 11 * MB, 'application/pdf')]);
  const rejected = m.getByTestId('upload-rejected');
  await expect(rejected).toContainText('ไม่ได้แนบ 3 ไฟล์');
  await expect(rejected).toContainText('ป้ายร้าน.png — รูปภาพใหญ่เกิน 5 MB');
  await expect(rejected).toContainText('setup.exe — ชนิดไฟล์ไม่รองรับ');
  await expect(rejected).toContainText('งบการเงิน.pdf — เอกสารใหญ่เกิน 10 MB');
  await expect(m.getByText('หน้าร้าน.jpg')).toBeVisible();
  await expect(usage).toContainText('รูปภาพ 2/5 · เอกสาร 1/5');

  // เลือกรูปเพิ่ม 5 รูป → รับ 3 (ครบ 5) และแจ้ง 2 รูปที่เกิน
  await input.setInputFiles(Array.from({ length: 5 }, (_, i) => file(`สินค้า-${i + 1}.webp`, 200 * 1024, 'image/webp')));
  await expect(rejected).toContainText('ไม่ได้แนบ 2 ไฟล์');
  await expect(rejected).toContainText('สินค้า-4.webp — แนบรูปภาพได้สูงสุด 5 ไฟล์');
  await expect(rejected).toContainText('สินค้า-5.webp — แนบรูปภาพได้สูงสุด 5 ไฟล์');
  await expect(usage).toContainText('รูปภาพ 5/5 · เอกสาร 1/5');
  // ยังแนบเอกสารได้ (นับแยกประเภท)
  await input.setInputFiles([file('หนังสือรับรอง.pdf', 2 * MB, 'application/pdf')]);
  await expect(usage).toContainText('รูปภาพ 5/5 · เอกสาร 2/5');
  await expect(rejected).toHaveCount(0);
  // ลบรูป 1 รูป → แนบรูปเพิ่มได้อีก
  await m.getByRole('listitem').filter({ hasText: 'สินค้า-1.webp' }).getByRole('button', { name: 'ลบไฟล์' }).click();
  await expect(usage).toContainText('รูปภาพ 4/5');
});

test('ขั้นแนบเอกสาร: ปุ่มไฟล์ตัวอย่างปิดเมื่อเอกสารครบ 5 ไฟล์ · ขนาดรวมเกิน 30 MB ไม่รับ', async ({ page }) => {
  const m = await openDocumentStep(page);
  const input = m.getByTestId('upload-input');
  const usage = m.getByTestId('upload-usage');
  await input.setInputFiles([file('ก.pdf', 9 * MB, 'application/pdf'), file('ข.pdf', 9 * MB, 'application/pdf'), file('ค.pdf', 9 * MB, 'application/pdf')]);
  await expect(usage).toContainText('เอกสาร 4/5');
  await input.setInputFiles([file('รูปใหญ่.jpg', 4 * MB, 'image/jpeg')]);
  await expect(m.getByTestId('upload-rejected')).toContainText('ขนาดรวมของไฟล์แนบเกิน 30 MB');
  await input.setInputFiles([file('ง.pdf', 100 * 1024, 'application/pdf')]);
  await expect(usage).toContainText('เอกสาร 5/5');
  const sample = m.locator('button[title^="แนบเอกสารครบ 5 ไฟล์แล้ว"]').first();
  await expect(sample).toBeDisabled();
});
