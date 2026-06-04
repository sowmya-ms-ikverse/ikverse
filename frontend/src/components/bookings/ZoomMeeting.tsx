import { Video } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Zoom Join Button - Simple URL-based joining
 * Uses Server-to-Server OAuth meeting URLs
 */
export function ZoomJoinButton({
  joinUrl,
  startUrl,
  className,
  isHost = false,
}: {
  joinUrl?: string;
  startUrl?: string;
  className?: string;
  isHost?: boolean;
}) {
  const handleJoin = () => {
    // Use startUrl for host, joinUrl for attendees
    const url = isHost && startUrl ? startUrl : joinUrl;
    if (url) {
      window.open(url, '_blank');
    }
  };

  if (!joinUrl && !startUrl) {
    return null;
  }

  return (
    <div className="space-y-2">
      <Button
        onClick={handleJoin}
        className={className}
        variant="default"
      >
        <Video className="w-4 h-4 mr-2" />
        {isHost ? 'Start Meeting (Host)' : 'Join Meeting'}
      </Button>
      {!isHost && (
        <p className="text-xs text-muted-foreground text-center">
          Click to join the meeting. The meeting will open in a new tab.
        </p>
      )}
    </div>
  );
}
