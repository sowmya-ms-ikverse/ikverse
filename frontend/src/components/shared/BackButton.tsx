import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BackButtonProps {
  onClick?: () => void;
  className?: string;
}

export function BackButton({ onClick, className = '' }: BackButtonProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      navigate(-1);
    }
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleClick}
      className={`fixed top-4 left-4 z-50 rounded-full bg-white border-white shadow-md hover:bg-gray-50 w-10 h-10 p-0 flex items-center justify-center ${className}`}
      title="Go back"
    >
      <ChevronLeft className="w-5 h-5 text-blue-600" />
    </Button>
  );
}
