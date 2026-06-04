import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type PackageType = 'ai_credits' | 'ik_coins';

export interface CreditPackage {
  id: string;
  package_type: PackageType;
  name: string;
  description: string;
  credits: number;
  price: number;
  original_price: number;
  linked_promo_code_id: string | null;
  currency: string;
  is_active: boolean;
  featured: boolean;
  featured_label: string;
  start_date: string | null;
  end_date: string | null;
  sort_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

interface Options {
  type?: PackageType;
  activeOnly?: boolean;
}

export function useCreditPackages(options: Options = {}) {
  const { type, activeOnly = false } = options;
  const [packages, setPackages] = useState<CreditPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPackages = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('credit_packages')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('price', { ascending: true });

    if (type) query = query.eq('package_type', type);
    if (activeOnly) query = query.eq('is_active', true);

    const { data, error } = await query;
    if (error) {
      setError(error.message);
      setPackages([]);
    } else {
      setPackages((data || []) as CreditPackage[]);
      setError(null);
    }
    setLoading(false);
  }, [type, activeOnly]);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  return { packages, loading, error, refetch: fetchPackages };
}
