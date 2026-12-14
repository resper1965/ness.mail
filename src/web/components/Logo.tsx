// Logotipo oficial da NESS (design system). Arquivos copiados como estão, sem redesenhar:
// positivo (texto escuro) para o tema claro e negativo (texto claro) para o escuro.
// A altura é proporcional ao `size`; os dois arquivos têm proporções ligeiramente diferentes.
export function LogoMark({ size = 22 }: { size?: number }) {
  return (
    <>
      <img src="/ness-positivo.png" alt="ness." height={size} style={{ height: size, width: 'auto' }} className="block shrink-0 dark:hidden" />
      <img src="/ness-negativo.png" alt="ness." height={size} style={{ height: size, width: 'auto' }} className="hidden shrink-0 dark:block" />
    </>
  );
}

export function Logo({ size = 22 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2">
      <LogoMark size={size} />
    </div>
  );
}
