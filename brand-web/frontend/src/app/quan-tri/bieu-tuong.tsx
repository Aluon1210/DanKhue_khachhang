const paths = {
  overview: "M3 3h8v8H3z M15 3h6v5h-6z M15 12h6v9h-6z M3 15h8v6H3z",
  panel: "M3 4h18v16H3z M9 4v16",
  help: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5 M12 17h.01",
  box: "M12 2 3 7v10l9 5 9-5V7Zm-9 5 9 5 9-5m-9 5v10M7.5 4.5l9 5",
  layers: "m12 3 10 5-10 5L2 8Zm-9 10 9 5 9-5M3 17l9 5 9-5",
  image: "M3 4h18v16H3z M4 17l5-5 4 4 3-4 5 5 M15 8h.01",
  article: "M5 3h14v18H5z M8 7h8M8 11h8M8 15h5",
  orders: "M5 5h14l1 16H4ZM9 8V6a3 3 0 0 1 6 0v2",
  truck: "M2 5h12v11H2Zm12 5h4l4 4v2h-8M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  folder: "M3 5h7l2 3h9v12H3z",
  menu: "M3 6h18M3 12h18M3 18h18",
  external: "M13 4h7v7m0-7-11 11M9 5H4v15h15v-5",
  plus: "M12 5v14M5 12h14",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6",
  filter: "M3 7h5m5 0h8M3 17h10m5 0h3M8 4h5v6H8zm5 10h5v6h-5z",
  star: "m12 2.8 2.9 6 6.6.9-4.8 4.7 1.1 6.6-5.8-3.1L6.2 21l1.1-6.6-4.8-4.7 6.6-.9z",
  chevron: "m6 9 6 6 6-6",
  sort: "m7 4-3 3m3-3 3 3M7 4v15m10 1 3-3m-3 3-3-3m3 3V5",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a8 8 0 0 1 16 0v2",
  chat: "M3 4h18v13H9l-6 4z",
} as const;

export type IconName = keyof typeof paths;
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}
