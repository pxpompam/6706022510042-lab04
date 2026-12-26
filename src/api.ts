// ทุกฟังก์ชันที่คุยกับ API อยู่ไฟล์นี้ที่เดียว component ไม่เรียก fetch เอง
// อย่าลืม export หน้าฟังก์ชัน
//
// CP1
//   - getItems(): Promise<Equipment[]>   GET /api/items
//     ตรวจ res.ok ถ้าไม่ใช่ให้ throw new Error(`โหลดไม่สำเร็จ (${res.status})`)
//
// CP3 (ถ้า res.ok เป็น false ให้ throw ข้อความจาก server คือ body.message)
//   - addRequest(name)              POST   /api/items             ส่ง { name }
//   - borrowRequest(id, userId)     POST   /api/items/:id/borrow  ส่ง { userId }
//   - returnRequest(id)             POST   /api/items/:id/return
//   - removeRequest(id)             DELETE /api/items/:id
//   ทำสำเร็จแล้ว server ตอบ 204 ไม่มีเนื้อหา (ยกเว้นเพิ่ม) จึงไม่ต้อง res.json()
import type { Equipment } from "./types";
import { USER_ID } from "./user";

async function send(url: string, options?: RequestInit) {
  const res = await fetch(url, options);
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error ?? body?.message ?? `ทำรายการไม่สำเร็จ (${res.status})`);
  }
  return res;
}

function postJson(url: string, data: object) {
  return send(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function getItems(): Promise<Equipment[]> {
  const res = await fetch("/api/items");
  if (!res.ok) throw new Error(`โหลดไม่สำเร็จ (${res.status})`);
  return res.json();
}

export async function addRequest(name: string) {
  await postJson("/api/items", { name });
}

export async function borrowRequest(id: Equipment["id"]) {
  await postJson(`/api/items/${id}/borrow`, { userId: USER_ID });
}

export async function returnRequest(id: Equipment["id"]) {
  await send(`/api/items/${id}/return`, { method: "POST" });
}

export async function removeRequest(id: Equipment["id"]) {
  await send(`/api/items/${id}`, { method: "DELETE" });
}