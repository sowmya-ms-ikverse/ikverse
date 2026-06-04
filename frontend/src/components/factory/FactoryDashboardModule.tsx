import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FactoryStatsCards } from './FactoryStatsCards';
import { FactoryDetailsCard } from './FactoryDetailsCard';
import { FactoryRatingCard } from './FactoryRatingCard';
import { BoardCapacityCard } from './BoardCapacityCard';
import { MachineryAvailabilityCard } from './MachineryAvailabilityCard';
import { SiteCapabilitiesCard } from './SiteCapabilitiesCard';
import {
  MOCK_FACTORY_STATS,
  MOCK_FACTORY_DETAILS,
  MOCK_FACTORY_RATING,
  MOCK_BOARD_CAPACITY,
  MOCK_MACHINERY,
  MOCK_SITE_CAPABILITIES,
  type MachineryItem,
  type SiteCapabilities,
  type FactoryStats,
  ALL_MACHINERY_TYPES,
} from '@/types/factory';
import { FactoryAPI, Token } from '@/lib/api';
import { toast } from 'sonner';

export function FactoryDashboardModule() {
  const [factoryStats, setFactoryStats] = useState<FactoryStats>({
    activeProjects: 0,
    completedProjects: 0,
    totalProjects: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [machinery, setMachinery] = useState<MachineryItem[]>(MOCK_MACHINERY);
  const [loadingMachinery, setLoadingMachinery] = useState(true);
  const [siteCapabilities, setSiteCapabilities] = useState<SiteCapabilities>(MOCK_SITE_CAPABILITIES);
  const [loadingSiteCapabilities, setLoadingSiteCapabilities] = useState(true);

  useEffect(() => {
    fetchFactoryStats();
    fetchMachinery();
    fetchSiteCapabilities();
  }, []);

  const fetchFactoryStats = async () => {
    try {
      setLoadingStats(true);
      const token = Token.get();
      if (!token) {
        setLoadingStats(false);
        // Set to zeros if no token
        setFactoryStats({
          activeProjects: 0,
          completedProjects: 0,
          totalProjects: 0,
        });
        return;
      }

      const response = await FactoryAPI.getStats(token);
      
      if (response && response.success && response.stats) {
        const newStats = {
          activeProjects: Number(response.stats.activeProjects) || 0,
          completedProjects: Number(response.stats.completedProjects) || 0,
          totalProjects: Number(response.stats.totalProjects) || 0,
        };
        setFactoryStats(newStats);
      } else {
        // Set to zeros if API response is invalid, don't use mock data
        setFactoryStats({
          activeProjects: 0,
          completedProjects: 0,
          totalProjects: 0,
        });
      }
    } catch (err: any) {
      console.error('Error fetching factory stats:', err);
      // Set to zeros on error, don't use mock data
      setFactoryStats({
        activeProjects: 0,
        completedProjects: 0,
        totalProjects: 0,
      });
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchMachinery = async () => {
    try {
      setLoadingMachinery(true);
      const token = Token.get();
      if (!token) {
        setLoadingMachinery(false);
        return;
      }

      const response = await FactoryAPI.getMachinery(token);
      if (response.success) {
        // Ensure all machinery types are represented
        const machineryMap = new Map(
          (response.machinery || []).map((m: MachineryItem) => [m.type, m])
        );
        
        const fullMachineryList = ALL_MACHINERY_TYPES.map(type => {
          const existing = machineryMap.get(type);
          return existing || { type, available: false, quantity: undefined };
        });
        
        setMachinery(fullMachineryList);
      }
    } catch (err: any) {
      console.error('Error fetching machinery:', err);
      // Keep mock data on error
      setMachinery(MOCK_MACHINERY);
    } finally {
      setLoadingMachinery(false);
    }
  };

  const fetchSiteCapabilities = async () => {
    try {
      setLoadingSiteCapabilities(true);
      const token = Token.get();
      if (!token) {
        setLoadingSiteCapabilities(false);
        return;
      }

      const response = await FactoryAPI.getSiteCapabilities(token);
      if (response.success && response.capabilities) {
        setSiteCapabilities(response.capabilities);
      }
    } catch (err: any) {
      console.error('Error fetching site capabilities:', err);
      // Keep mock data on error
      setSiteCapabilities(MOCK_SITE_CAPABILITIES);
    } finally {
      setLoadingSiteCapabilities(false);
    }
  };

  const handleMachineryUpdate = async (updatedMachinery: MachineryItem[]) => {
    try {
      const token = Token.get();
      if (!token) {
        toast.error('Please login to update machinery');
        return;
      }

      const response = await FactoryAPI.updateMachinery(updatedMachinery, token);
      if (response.success) {
        // Ensure all machinery types are represented in the response
        const machineryMap = new Map(
          (response.machinery || []).map((m: MachineryItem) => [m.type, m])
        );
        
        const fullMachineryList = ALL_MACHINERY_TYPES.map(type => {
          const existing = machineryMap.get(type);
          return existing || { type, available: false, quantity: undefined };
        });
        
        setMachinery(fullMachineryList);
        toast.success('Machinery availability updated successfully');
      } else {
        toast.error(response.message || 'Failed to update machinery');
      }
    } catch (err: any) {
      console.error('Error updating machinery:', err);
      toast.error(err?.message || 'Failed to update machinery availability');
    }
  };

  const handleSiteCapabilitiesUpdate = async (updatedCapabilities: SiteCapabilities) => {
    try {
      const token = Token.get();
      if (!token) {
        toast.error('Please login to update site capabilities');
        return;
      }

      const response = await FactoryAPI.updateSiteCapabilities(updatedCapabilities, token);
      if (response.success) {
        setSiteCapabilities(response.capabilities);
        toast.success('Site capabilities updated successfully');
      } else {
        toast.error(response.message || 'Failed to update site capabilities');
      }
    } catch (err: any) {
      console.error('Error updating site capabilities:', err);
      toast.error(err?.message || 'Failed to update site capabilities');
    }
  };

  return (
    <div className="p-6 lg:p-8 overflow-x-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-6"
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">{MOCK_FACTORY_DETAILS.factoryName} Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage your manufacturing operations</p>
        </div>

        {/* Stats Cards */}
        {loadingStats ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border-border/50 rounded-lg border p-6 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-muted"></div>
                  <div className="flex-1">
                    <div className="h-8 w-16 bg-muted rounded mb-2"></div>
                    <div className="h-4 w-24 bg-muted rounded"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <FactoryStatsCards stats={factoryStats} />
        )}

        {/* Factory Details + Rating */}
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
          <FactoryDetailsCard details={MOCK_FACTORY_DETAILS} />
          <FactoryRatingCard rating={MOCK_FACTORY_RATING} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Board Capacity */}
          <BoardCapacityCard capacity={MOCK_BOARD_CAPACITY} />

          {/* Site Capabilities */}
          <SiteCapabilitiesCard 
            capabilities={siteCapabilities} 
            onUpdate={handleSiteCapabilitiesUpdate}
          />
        </div>

        {/* Machinery Availability */}
        <MachineryAvailabilityCard 
          machinery={machinery} 
          onUpdate={handleMachineryUpdate}
        />
      </motion.div>
    </div>
  );
}
