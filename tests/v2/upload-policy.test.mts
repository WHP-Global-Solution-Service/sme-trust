/** นโยบายไฟล์แนบตอนลงทะเบียนร้านค้า — ชนิดไฟล์ · ขนาดต่อไฟล์ · จำนวนสูงสุดแยกรูปภาพ/เอกสาร · ขนาดรวม */
import { check, describe, finish } from '../harness.mts';

const U = await import('@/utils/uploadPolicy');
const P = U.REGISTRATION_UPLOAD_POLICY;
const MB = 1024;
const f = (name: string, mb: number) => ({ name, sizeKb: Math.round(mb * MB) });

describe('ค่าที่กำหนด');
check(P.image.maxFiles === 5 && P.image.maxMb === 5 && P.document.maxFiles === 5 && P.document.maxMb === 10 && P.totalMaxMb === 30, 'รูปภาพ ≤ 5 MB สูงสุด 5 รูป · เอกสาร ≤ 10 MB สูงสุด 5 ไฟล์ · รวม ≤ 30 MB');
check(U.acceptAttr(P) === '.jpg,.jpeg,.png,.webp,.pdf', 'ช่องเลือกไฟล์รับเฉพาะ JPG / PNG / WEBP / PDF');
check(U.policyLines(P).join(' | ') === 'รูปภาพ (JPG / PNG / WEBP) ไม่เกิน 5 MB ต่อไฟล์ · สูงสุด 5 ไฟล์ | เอกสาร (PDF) ไม่เกิน 10 MB ต่อไฟล์ · สูงสุด 5 ไฟล์ | ขนาดรวมทั้งหมดไม่เกิน 30 MB', 'ข้อความกติกาที่ผู้ใช้เห็น');

describe('จำแนกชนิดไฟล์');
check(U.fileCategory('หน้าร้าน.JPG', P) === 'image' && U.fileCategory('a.jpeg', P) === 'image' && U.fileCategory('a.webp', P) === 'image', 'JPG/JPEG/WEBP (ไม่สนตัวพิมพ์) = รูปภาพ');
check(U.fileCategory('ทะเบียนพาณิชย์.pdf', P) === 'document', 'PDF = เอกสาร');
check(U.fileCategory('setup.exe', P) === undefined && U.fileCategory('ไม่มีนามสกุล', P) === undefined && U.fileCategory('a.docx', P) === undefined, 'ชนิดอื่นไม่รับ');

describe('ตรวจไฟล์ที่เลือก');
let r = U.admitFiles([], [f('a.jpg', 1), f('b.png', 5), f('c.png', 5.01)], P);
check(r.accepted.length === 2 && r.rejected.length === 1 && r.rejected[0].reason.includes('ใหญ่เกิน 5 MB'), 'รูปภาพเกิน 5 MB ไม่รับ (5 MB พอดีรับได้)');
r = U.admitFiles([], [f('a.pdf', 10), f('b.pdf', 10.5)], P);
check(r.accepted.length === 1 && r.rejected[0].reason.includes('ใหญ่เกิน 10 MB'), 'เอกสารเกิน 10 MB ไม่รับ');
r = U.admitFiles([], Array.from({ length: 7 }, (_, i) => f(`p${i}.jpg`, 0.5)), P);
check(r.accepted.length === 5 && r.rejected.length === 2 && r.rejected.every((x) => x.reason === 'แนบรูปภาพได้สูงสุด 5 ไฟล์'), 'รูปภาพเกิน 5 รูป → รับ 5 รูปแรก');
r = U.admitFiles(Array.from({ length: 5 }, (_, i) => f(`d${i}.pdf`, 0.2)), [f('x.pdf', 0.2), f('y.jpg', 0.2)], P);
check(r.accepted.map((x) => x.name).join() === 'y.jpg' && r.rejected[0].reason === 'แนบเอกสารได้สูงสุด 5 ไฟล์', 'จำนวนนับแยกประเภท — เอกสารครบ 5 ยังแนบรูปได้');
r = U.admitFiles([f('a.pdf', 9), f('b.pdf', 9), f('c.pdf', 9)], [f('d.jpg', 4)], P);
check(r.accepted.length === 0 && r.rejected[0].reason === 'ขนาดรวมของไฟล์แนบเกิน 30 MB', 'ขนาดรวมเกิน 30 MB ไม่รับ');
r = U.admitFiles([], [f('setup.exe', 0.1), f('ok.pdf', 0.1)], P);
check(r.accepted.length === 1 && r.rejected[0].reason.startsWith('ชนิดไฟล์ไม่รองรับ'), 'ไฟล์ชนิดไม่รองรับถูกปฏิเสธพร้อมเหตุผล ไฟล์อื่นยังรับ');
const u = U.usage([f('a.jpg', 1), f('b.pdf', 2), f('c.pdf', 0.5)], P);
check(u.image === 1 && u.document === 2 && U.fmtMb(u.totalKb) === '3.5 MB', 'สรุปการใช้งาน: จำนวนแต่ละประเภทและขนาดรวม');

finish();
