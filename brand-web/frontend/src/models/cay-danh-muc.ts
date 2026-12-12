export type Category = {
  id: number; parent_id: number | null; name: string; slug: string;
  description: string | null; image_id: number | null; sector_slug: string | null;
  sort_order: number; display_type: "default" | "products" | "children" | "both";
};

export type CategoryMenuItem = Pick<Category, "id" | "name" | "slug"> & {
  children: CategoryMenuItem[];
};

type CategoryNode = Pick<Category, "id" | "parent_id" | "name" | "slug" | "sort_order">;

// Duyệt cây theo thứ tự hiển thị, giữ đường dẫn tổ tiên để lọc cả một nhánh.
export function categoryTree<T extends CategoryNode>(categories: T[]) {
  const children = new Map<number | null, T[]>();
  for (const category of categories) {
    const siblings = children.get(category.parent_id) ?? [];
    siblings.push(category);
    children.set(category.parent_id, siblings);
  }
  const result: (T & { ancestors: number[] })[] = [];
  function visit(parent: number | null, ancestors: number[]) {
    const siblings = children.get(parent) ?? [];
    siblings.sort((a,b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name,"vi") || a.id - b.id);
    for (const category of siblings) {
      result.push({ ...category, ancestors });
      visit(category.id, [...ancestors, category.id]);
    }
  }
  visit(null, []);
  return result;
}

export function categoryMenu(categories: CategoryNode[]) {
  const menu: CategoryMenuItem[] = [];
  const items = new Map<number, CategoryMenuItem>();

  for (const { id, name, slug, parent_id } of categoryTree(categories)) {
    const item: CategoryMenuItem = { id, name, slug, children: [] };
    const parent = parent_id === null ? undefined : items.get(parent_id);
    (parent?.children ?? menu).push(item);
    items.set(id, item);
  }

  return menu;
}

export function categorySlug(name: string) {
  return name.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/đ/g,"d").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
}

export const displayTypes = { default: "Mặc định", products: "Sản phẩm", children: "Danh mục con", both: "Cả hai" };
