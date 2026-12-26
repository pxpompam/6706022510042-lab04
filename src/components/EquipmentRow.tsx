// อุปกรณ์หนึ่งแถว (หน้าตาจาก Lab 3 ให้ไว้ ปุ่มยังกดไม่ได้ผล)
//
// CP3
//   - useMutation 3 ตัว: borrow, giveBack, remove (return เป็นคำสงวน ตั้งชื่อตัวแปรไม่ได้)
//     mutationFn เรียกฟังก์ชันจาก ../api
//     onSuccess คืนผลของ queryClient.invalidateQueries({ queryKey: ["items"] })
//   - ใส่ onClick ให้ปุ่ม เช่น onClick={() => borrow.mutate(item.id)}
//     และ disabled ระหว่างที่ isPending
//   - ผิดพลาดให้แสดง <span role="alert">ข้อความจาก server</span> ในแถวนี้
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { borrowRequest, returnRequest, removeRequest } from "../api";
import type { Equipment } from "../types";

export function EquipmentRow({ item }: { item: Equipment }) {
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: ["items"] });

  const borrow = useMutation({ mutationFn: borrowRequest, onSuccess });
  const giveBack = useMutation({ mutationFn: returnRequest, onSuccess });
  const remove = useMutation({ mutationFn: removeRequest, onSuccess });

  const pending = borrow.isPending || giveBack.isPending || remove.isPending;
  const error = borrow.error ?? giveBack.error ?? remove.error;

  function run(mutation: typeof borrow) {
    borrow.reset();
    giveBack.reset();
    remove.reset();
    mutation.mutate(item.id);
  }

  return (
    <li>
      <span>
        {item.name} · {item.status === "borrowed" ? `${item.borrowedBy ?? ""}ยืม` : "ว่าง"}
      </span>
      {item.status === "borrowed" ? (
        <button disabled={pending} onClick={() => run(giveBack)}>คืน</button>
      ) : (
        <button disabled={pending} onClick={() => run(borrow)}>ยืม</button>
      )}
      <button disabled={pending} onClick={() => run(remove)}>ลบ</button>
      {error && <span role="alert">{error.message}</span>}
    </li>
  );
}