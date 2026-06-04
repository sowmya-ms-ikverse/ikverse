import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import appleIcon from '@/assets/icons/Apple.png';

export const AppleSignInButton = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { signInWithApple } = useAuth();
  const { toast } = useToast();

  const handleAppleSignIn = async () => {
    setIsLoading(true);
    try {
      await signInWithApple();
    } catch (err: any) {
      console.error('Apple Sign In Error:', err);
      toast({
        title: 'Sign In Failed',
        description: err.message || 'An error occurred during Apple sign in. Please try again.',
        variant: 'destructive'
      });
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      className="w-full"
      onClick={handleAppleSignIn}
      disabled={isLoading}
    >
      {isLoading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <img src={appleIcon} alt="Apple" className="mr-2 h-4 w-3" />
      )}
      Continue with Apple
    </Button>
  );
};
