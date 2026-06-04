import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import microsoftIcon from '@/assets/icons/microsoft.svg';

export const MicrosoftSignInButton = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { signInWithMicrosoft } = useAuth();
  const { toast } = useToast();

  const handleMicrosoftSignIn = async () => {
    setIsLoading(true);
    try {
      await signInWithMicrosoft();
    } catch (err: any) {
      console.error('Microsoft Sign In Error:', err);
      toast({
        title: 'Sign In Failed',
        description: err.message || 'An error occurred during Microsoft sign in. Please try again.',
        variant: 'destructive'
      });
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      className="w-full"
      onClick={handleMicrosoftSignIn}
      disabled={isLoading}
    >
      {isLoading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <img src={microsoftIcon} alt="Microsoft" className="mr-2 h-4 w-4" />
      )}
      Continue with Microsoft
    </Button>
  );
};
