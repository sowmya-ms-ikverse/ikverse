import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import googleIcon from '@/assets/icons/google.png';

export const GoogleSignInButton = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { signInWithGoogle } = useAuth();
  const { toast } = useToast();

  const handleGoogleSignIn = async () => {
    console.error('DEBUG: Google Sign In button clicked');
    setIsLoading(true);
    try {
      console.log('DEBUG: Triggering useAuth.signInWithGoogle');
      await signInWithGoogle();
      console.log('DEBUG: signInWithGoogle returned (redirect should have happened)');
    } catch (err: any) {
      console.error('DEBUG: Google Sign In Error caught in button:', err);
      toast({
        title: 'Sign In Failed',
        description: err.message || 'An error occurred during Google sign in. Please try again.',
        variant: 'destructive'
      });
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      className="w-full"
      onClick={handleGoogleSignIn}
      disabled={isLoading}
    >
      {isLoading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <img src={googleIcon} alt="Google" className="mr-2 h-4 w-4" />
      )}
      Continue with Google
    </Button>
  );
};

