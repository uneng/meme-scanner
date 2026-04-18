
interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'rect' | 'circle';
}

export function Skeleton({ className = '', variant = 'rect' }: SkeletonProps) {
  const baseClasses = 'animate-pulse bg-zinc-800/50';
  const variantClasses = {
    text: 'h-4 w-full rounded',
    rect: 'rounded-2xl',
    circle: 'rounded-full',
  };

  return <div className={`${baseClasses} ${variantClasses[variant]} ${className}`} />;
}

export function TableRowSkeleton() {
  return (
    <div className="flex items-center gap-4 py-4 px-8 border-b border-zinc-900">
      <Skeleton className="w-10 h-10" variant="circle" />
      <div className="flex-1 space-y-2">
        <Skeleton className="w-24 h-4" variant="text" />
        <Skeleton className="w-16 h-3" variant="text" />
      </div>
      <Skeleton className="w-20 h-4" variant="text" />
      <Skeleton className="w-24 h-4" variant="text" />
      <Skeleton className="w-12 h-8" />
    </div>
  );
}
