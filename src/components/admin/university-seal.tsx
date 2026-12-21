import Image from 'next/image';
import { cn } from '@/lib/utils';

export function UniversitySeal({
  size = 40,
  className,
  priority = false,
  decorative = false,
}: {
  size?: number;
  className?: string;
  priority?: boolean;
  decorative?: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-cms-surface ring-1 ring-cms-gold/70',
        className
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src="/images/unity-seal.jpg"
        alt={decorative ? '' : 'Unity University seal'}
        width={size * 2}
        height={size * 2}
        className="size-full object-contain"
        priority={priority}
      />
    </span>
  );
}
