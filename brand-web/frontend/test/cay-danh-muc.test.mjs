import assert from "node:assert/strict";
import { test } from "node:test";
import { categoryMenu, categorySlug, categoryTree } from "../src/models/cay-danh-muc.ts";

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

test("Menu giữ đúng nhánh, thứ tự và danh mục không có cấp con", () => {
  const rows = [
    {id:4,parent_id:2,name:"Hướng dẫn đặt hàng",slug:"dat-hang",sort_order:0},
    {id:3,parent_id:null,name:"Tin tức",slug:"tin-tuc",sort_order:2},
    {id:2,parent_id:1,name:"Mua hàng",slug:"mua-hang",sort_order:0},
    {id:1,parent_id:null,name:"Hướng dẫn",slug:"huong-dan",sort_order:1},
  ];
  assert.deepEqual(categoryMenu(rows), [
    {id:1,name:"Hướng dẫn",slug:"huong-dan",children:[
      {id:2,name:"Mua hàng",slug:"mua-hang",children:[
        {id:4,name:"Hướng dẫn đặt hàng",slug:"dat-hang",children:[]},
      ]},
    ]},
    {id:3,name:"Tin tức",slug:"tin-tuc",children:[]},
  ]);
  assert.deepEqual(categoryMenu([]), []);
});
