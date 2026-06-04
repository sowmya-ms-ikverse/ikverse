import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import linkedinIcon from '@/assets/icons/LinkedIn.png';

export const LinkedInSignInButton = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { signInWithLinkedIn } = useAuth();
  const { toast } = useToast();

  const handleLinkedInSignIn = async () => {
    setIsLoading(true);
    try {
      await signInWithLinkedIn();
    } catch (err: any) {
      console.error('LinkedIn Sign In Error:', err);
      toast({
        title: 'Sign In Failed',
        description: err.message || 'An error occurred during LinkedIn sign in. Please try again.',
        variant: 'destructive'
      });
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      className="w-full"
      onClick={handleLinkedInSignIn}
      disabled={isLoading}
    >
      {isLoading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <img src={linkedinIcon} alt="LinkedIn" className="mr-2 h-4 w-4" />
      )}
      Continue with LinkedIn
    </Button>
  );
};
