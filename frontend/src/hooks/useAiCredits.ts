import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

/**
 * Reads & mutates AI credits from designer_subscriptions.
 *
 * Two balances are tracked:
 *  - free_credits_remaining: monthly free allowance (e.g. 5/month for homeowners),
 *    resets every month, NEVER accumulates.
 *  - ai_credits_remaining: purchased credits, accumulate, never expire.
 *
 * `credits` returned by this hook is the SUM of both, so existing UI keeps working.
 * Deductions always consume free credits first, then purchased.
 */
export function useAiCredits(starterBalance = 0) {
  const { user } = useAuth();
  const [credits, setCredits] = useState<number>(0);
  const [freeCredits, setFreeCredits] = useState<number>(0);
  const [paidCredits, setPaidCredits] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  const applyBalances = (free: number, paid: number) => {
    setFreeCredits(free);
    setPaidCredits(paid);
    setCredits(free + paid);
  };

  const fetchCredits = useCallback(async () => {
    if (!user?.id) {
      applyBalances(0, 0);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('designer_subscriptions')
      .select('ai_credits_remaining, free_credits_remaining')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      console.error('Failed to load AI credits:', error);
      setLoading(false);
      return;
    }

    if (!data) {
      // Ensure a subscription row exists for this user via SECURITY DEFINER RPC.
      // (Direct INSERT is no longer allowed for end users — server functions only.)
      const { error: initErr } = await supabase.rpc('init_my_designer_subscription');
      if (initErr) {
        console.error('Failed to initialise AI credits:', initErr);
        applyBalances(0, 0);
      } else {
        const { data: inserted } = await supabase
          .from('designer_subscriptions')
          .select('ai_credits_remaining, free_credits_remaining')
          .eq('user_id', user.id)
          .maybeSingle();
        // DEMO: Add 15 credits temporarily for demo - remove after demo
        const demoPaidCredits = (inserted?.ai_credits_remaining ?? 0) + 15;
        applyBalances(
          inserted?.free_credits_remaining ?? 0,
          demoPaidCredits,
        );
      }
    } else {
      // DEMO: Add 15 credits temporarily for demo - remove after demo
      const demoPaidCredits = (data.ai_credits_remaining ?? 0) + 15;
      applyBalances(data.free_credits_remaining ?? 0, demoPaidCredits);
    }
    setLoading(false);
  }, [user?.id, starterBalance]);

  useEffect(() => {
    fetchCredits();
  }, [fetchCredits]);

  // Subscribe to realtime updates so any deduction (e.g. from AI Renders)
  // is reflected instantly on dashboards / stat cards across the app.
  useEffect(() => {
    if (!user?.id) return;
    const channel = supabase
      .channel(`ai-credits-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'designer_subscriptions',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const row = payload.new as {
            ai_credits_remaining?: number;
            free_credits_remaining?: number;
          };
          if (row) {
            applyBalances(row.free_credits_remaining ?? 0, row.ai_credits_remaining ?? 0);
          }
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  /**
   * Atomically deduct `amount` credits via the database RPC.
   * Free credits are consumed before purchased credits.
   */
  const deductCredits = useCallback(
    async (amount = 1): Promise<boolean> => {
      if (!user?.id) return false;

      const { data, error } = await supabase.rpc('deduct_ai_credits', {
        _user_id: user.id,
        _amount: amount,
      });

      if (error) {
        console.error('Failed to deduct AI credits:', error);
        return false;
      }

      const result = data as { success: boolean; free_remaining?: number; paid_remaining?: number };
      if (!result?.success) return false;

      applyBalances(result.free_remaining ?? 0, result.paid_remaining ?? 0);
      return true;
    },
    [user?.id]
  );

  return { credits, freeCredits, paidCredits, loading, refresh: fetchCredits, deductCredits };
}
