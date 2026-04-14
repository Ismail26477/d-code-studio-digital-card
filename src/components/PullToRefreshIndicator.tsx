import { Loader2 } from "lucide-react";

interface Props {
  pullDistance: number;
  isRefreshing: boolean;
  threshold: number;
}

export default function PullToRefreshIndicator({ pullDistance, isRefreshing, threshold }: Props) {
  if (pullDistance === 0 && !isRefreshing) return null;

  const progress = Math.min(pullDistance / threshold, 1);
  const rotation = progress * 360;

  return (
    <div
      className="flex items-center justify-center overflow-hidden transition-all duration-200"
      style={{ height: pullDistance }}
    >
      {isRefreshing ? (
        <Loader2 className="h-6 w-6 text-primary animate-spin" />
      ) : (
        <div
          className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent transition-transform"
          style={{ transform: `rotate(${rotation}deg)`, opacity: progress }}
        />
      )}
    </div>
  );
}
