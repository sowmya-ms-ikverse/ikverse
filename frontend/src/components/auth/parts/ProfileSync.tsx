import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { AuthAPI } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

export const ProfileSync = () => {
  const { isAuthenticated, getToken, user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const syncProfile = async () => {
      const pendingData = localStorage.getItem('pending_onboarding');
      if (isAuthenticated && pendingData) {
        try {
          const data = JSON.parse(pendingData);
          const token = await getToken();
          
          if (token) {
            // 1. Sync Role
            await AuthAPI.registerRole({ role: data.role.toUpperCase() }, token);
            
            // 2. Sync Profile
            await AuthAPI.registerProfile({
              first_name: data.firstName,
              last_name: data.lastName,
              mobile: data.mobileNumber,
              city: data.city
            }, token);

            toast({
              title: 'Profile Updated',
              description: 'Your account details have been synchronized successfully.'
            });

            // Clear pending data after success
            localStorage.removeItem('pending_onboarding');
          }
        } catch (error: any) {
          console.error('Profile sync error:', error);
          toast({
            title: 'Sync Warning',
            description: 'We couldn\'t sync your full profile automatically. You may need to update it in settings.',
            variant: 'destructive'
          });
          // Clear it anyway to stop the infinite loop
          localStorage.removeItem('pending_onboarding');
        }
      }
    };

    syncProfile();
  }, [isAuthenticated, getToken, toast]);

  return null;
};
