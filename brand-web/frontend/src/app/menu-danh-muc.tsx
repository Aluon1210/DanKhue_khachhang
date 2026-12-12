"use client";

import Link from "next/link";
import { useId, useLayoutEffect, useRef, useState } from "react";
import type { CategoryMenuItem } from "@/models/cay-danh-muc";
import "./menu-danh-muc.css";

type MenuItemProps = {
  name: string;
  href: string;
  categories: CategoryMenuItem[];
  categoryPath: string;
  desktop: boolean;
  root?: boolean;
  onNavigate: () => void;
};

function MenuItem({ name, href, categories, categoryPath, desktop, root, onNavigate }: MenuItemProps) {
  const [open, setOpen] = useState(false);
  const submenuId = useId();
  const itemRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const submenuRef = useRef<HTMLUListElement>(null);
  const hasChildren = categories.length > 0;

  useLayoutEffect(() => {
    const item = itemRef.current;
    const submenu = submenuRef.current;
    if (!open || !desktop || !item || !submenu) return;

    function positionSubmenu() {
      if (!item || !submenu) return;
      if (item.closest(".dk-category-submenu--scroll")) {
        submenu.classList.remove("dk-category-submenu--scroll");
        submenu.style.removeProperty("max-height");
        return;
      }
      const anchor = item.getBoundingClientRect();
      const availableHeight = Math.max(44, window.innerHeight - (root ? anchor.bottom : 8) - 8);
      submenu.style.maxHeight = `${availableHeight}px`;
      submenu.classList.toggle("dk-category-submenu--scroll", submenu.scrollHeight > availableHeight);
      const width = submenu.offsetWidth;
      const viewportWidth = document.documentElement.clientWidth;
      let left = root ? anchor.left : anchor.right;
      if (!root && left + width > viewportWidth - 8) left = anchor.left - width;
      left = Math.max(8, Math.min(left, viewportWidth - width - 8));
      const shiftUp = root ? 0 : Math.max(0, anchor.top + submenu.offsetHeight + 8 - window.innerHeight);
      submenu.style.left = `${left - anchor.left}px`;
      submenu.style.top = root ? "100%" : `${-Math.min(shiftUp, Math.max(0, anchor.top - 8))}px`;
    }

    positionSubmenu();
    window.addEventListener("resize", positionSubmenu);
    return () => window.removeEventListener("resize", positionSubmenu);
  }, [open, desktop, root]);

  return (
    <div
      ref={itemRef}
      className="dk-category-item"
      onPointerEnter={(event) => {
        if (desktop && hasChildren && event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (desktop && event.pointerType === "mouse" && !event.currentTarget.querySelector(":focus-visible")) {
          setOpen(false);
        }
      }}
      onBlur={(event) => {
        if (desktop && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
    >
      <div className="dk-category-row">
        <Link href={href} prefetch={root ? undefined : false} onClick={onNavigate}>{name}</Link>
        {hasChildren && (
          <button
            ref={buttonRef}
            type="button"
            aria-label={`Danh mục con của ${name}`}
            aria-expanded={open}
            aria-controls={open ? submenuId : undefined}
            onClick={() => setOpen(!open)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d={desktop && !root ? "m6 4 4 4-4 4" : "m4 6 4 4 4-4"} />
            </svg>
          </button>
        )}
      </div>
      {hasChildren && open && (
        <ul id={submenuId} className="dk-category-submenu" ref={submenuRef}>
          {categories.map((category) => (
            <li key={category.id}>
              <MenuItem
                name={category.name}
                href={categoryPath + encodeURIComponent(category.slug)}
                categories={category.children}
                categoryPath={categoryPath}
                desktop={desktop}
                onNavigate={onNavigate}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function MenuDanhMuc({
  onNavigate, ...props
}: Omit<MenuItemProps, "root" | "onNavigate" | "desktop"> & {
  desktop?: boolean;
  onNavigate?: () => void;
}) {
  const [version, setVersion] = useState(0);

  return (
    <MenuItem
      key={version}
      {...props}
      desktop={props.desktop ?? false}
      root
      onNavigate={() => {
        setVersion((current) => current + 1);
        onNavigate?.();
      }}
    />
  );
}
