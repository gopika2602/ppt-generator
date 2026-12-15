type PeaceLogoProps = { className?: string };

export const PEACE_LOGO_SRC = '/peace-slides-logo.jpeg';

export default function PeaceLogo({ className = 'peace-logo-image' }: PeaceLogoProps) {
  return <img className={className} src={PEACE_LOGO_SRC} alt="" aria-hidden="true" />;
}
