// Placeholder mark until the official ness.mail logo (design system assets/logo/) is dropped in.
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" fill="#00ade8" />
      <path fill="none" stroke="#04121c" strokeWidth="5" strokeLinejoin="miter" d="M14 20h36v26H14zM14 20l18 14 18-14" />
    </svg>
  );
}

export function Logo({ name = 'ness.mail' }: { name?: string }) {
  const [base, ...rest] = name.split('.');
  return (
    <div className="flex items-center gap-2">
      <LogoMark />
      <span className="font-[family-name:var(--font-head)] text-[15px] font-medium tracking-tight text-fg">
        {rest.length ? <>{base}<span className="text-[#00ade8]">.</span>{rest.join('.')}</> : name}
      </span>
    </div>
  );
}
