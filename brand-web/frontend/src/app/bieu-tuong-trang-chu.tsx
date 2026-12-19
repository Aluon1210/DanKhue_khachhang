const paths = {
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  left: <path d="m14 6-6 6 6 6" />,
  play: <path d="M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22ZM9 7.2v9.6L17.2 12 9 7.2Z" fill="currentColor" fillRule="evenodd" stroke="none" />,
  right: <path d="m10 6 6 6-6 6" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  helmet: <><path d="M4 16v-2a8 8 0 0 1 16 0v2M2 16h20v3H2zM12 6v5M8 7l1 4m7-4-1 4" /></>,
  shirt: <path d="m9 4-6 3-2 4 4 2 2-2v9h10v-9l2 2 4-2-2-4-6-3a3 3 0 0 1-6 0Z" />,
  layers: <path d="m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5" />,
  shield: <><path d="M12 2 4 5v6c0 5 3.5 8.5 8 11 4.5-2.5 8-6 8-11V5l-8-3Z" /><path d="m8.5 11.5 2.3 2.3 4.8-4.8" /></>,
  box: <path d="m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5M12 12v10M7 4.8l9 5" />,
  quote: <path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6" />,
  cartPlus: <><path d="M2 3h3l3 12h11l2-9H5.8M13.4 8.3v4.4m-2.2-2.2h4.4" /><circle cx="9.5" cy="19.5" r="1.3" /><circle cx="17.5" cy="19.5" r="1.3" /></>,
  fileList: <path d="M6 3h8l4 4v14H6zM14 3v5h4M9 11h6m-6 3h6m-6 3h4" />,
  handshake: <path d="M2 10l3-5 4 2m13 3-3-5-4 2m-6 0 2-1a2 2 0 0 1 2 0l3 2 4 5-4 5a2 2 0 0 1-3 0l-6-5m2-6-3 4a2 2 0 0 0 3 2l3-2 5 4M2 10l4 4 2-2m14-2-2 3" />,
  tag: <><path d="M3 12 12 3h8v8l-9 9z" /><circle cx="16.5" cy="6.5" r="1" /></>,
  truck: <><path d="M2 5h13v11H2zM15 9h4l3 3v4h-7z" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></>,
  headset: <path d="M4 13v-2a8 8 0 0 1 16 0v2M4 13h3v6H5a1 1 0 0 1-1-1v-5Zm16 0h-3v6h2a1 1 0 0 0 1-1v-5ZM17 19c0 2-2 3-5 3" />,
  chart: <path d="M4 20h16M7 16v-4m5 4V8m5 8V4" />,
  people: <><circle cx="12" cy="7" r="3" /><path d="M7 20v-3a5 5 0 0 1 10 0v3M5 5a2.5 2.5 0 0 0 0 5m14-5a2.5 2.5 0 0 1 0 5M2 18v-2a4 4 0 0 1 3-4m17 6v-2a4 4 0 0 0-3-4" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
} as const;

export type BieuTuongTrangChu = keyof typeof paths;

export default function BieuTuong({ name }: { name: BieuTuongTrangChu }) {
  return (
    <svg className="home-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
