import assert from "node:assert/strict";
import { test } from "node:test";
import { categorySlug, categoryTree } from "../src/models/cay-danh-muc.ts";

test("Ghép các nhánh nhiều cấp theo cha và thứ tự hiển thị", () => {
  const rows = [
    {id:3,parent_id:2,name:"Giấy A4",sort_order:0},
    {id:4,parent_id:null,name:"Bảo hộ",sort_order:2},
    {id:2,parent_id:1,name:"Giấy",sort_order:0},
    {id:1,parent_id:null,name:"Văn phòng phẩm",sort_order:1},
  ];
  assert.deepEqual(categoryTree(rows).map(c=>[c.id,c.ancestors]), [[1,[]],[2,[1]],[3,[1,2]],[4,[]]]);
  assert.equal(categorySlug(" Đầu, mặt & hô hấp "), "dau-mat-ho-hap");
});
