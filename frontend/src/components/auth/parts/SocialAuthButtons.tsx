import { GoogleSignInButton } from './GoogleSignInButton';
import { LinkedInSignInButton } from './LinkedInSignInButton';
import { MicrosoftSignInButton } from './MicrosoftSignInButton';
import { AppleSignInButton } from './AppleSignInButton';

export const SocialAuthButtons = () => {
  return (
    <div className="grid grid-cols-2 gap-3 w-full">
      <GoogleSignInButton />
      <LinkedInSignInButton />
      <MicrosoftSignInButton />
      <AppleSignInButton />
    </div>
  );
};
