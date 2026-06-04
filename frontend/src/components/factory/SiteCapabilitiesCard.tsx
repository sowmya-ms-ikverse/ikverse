import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, CheckCircle2, XCircle, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { type SiteCapabilities } from '@/types/factory';

interface SiteCapabilitiesCardProps {
  capabilities: SiteCapabilities;
  onUpdate?: (capabilities: SiteCapabilities) => void;
}

export function SiteCapabilitiesCard({ capabilities, onUpdate }: SiteCapabilitiesCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedCapabilities, setEditedCapabilities] = useState<SiteCapabilities>(capabilities);

  // Sync editedCapabilities when capabilities prop changes (e.g., after refresh)
  useEffect(() => {
    if (!isEditing) {
      setEditedCapabilities(capabilities);
    }
  }, [capabilities, isEditing]);

  const handleSave = () => {
    onUpdate?.(editedCapabilities);
    setIsEditing(false);
    // Don't show toast here - parent component will handle it
  };

  const handleCancel = () => {
    setEditedCapabilities(capabilities);
    setIsEditing(false);
  };

  const handleEditClick = () => {
    // Reset to current capabilities state when entering edit mode
    setEditedCapabilities(capabilities);
    setIsEditing(true);
  };

  const currentCapabilities = isEditing ? editedCapabilities : capabilities;

  const capabilityItems = [
    {
      key: 'hasSiteValidationTeam' as const,
      label: 'Site Validation Team',
      description: 'Team available for on-site validation and inspection',
    },
    {
      key: 'hasInstallationTeam' as const,
      label: 'Installation Team',
      description: 'Team available for on-site installation and setup',
    },
  ];

  return (
    <Card className="border-border/50">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          Site Validation & Installation
        </CardTitle>
        {!isEditing ? (
          <Button variant="ghost" size="sm" onClick={handleEditClick}>
            <Edit2 className="w-4 h-4 mr-1" />
            Edit
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={handleCancel}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave}>
              Save
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {capabilityItems.map((item) => (
            <div
              key={item.key}
              className={`p-4 rounded-xl border ${
                currentCapabilities[item.key]
                  ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800'
                  : 'bg-muted/30 border-border/50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-foreground">{item.label}</span>
                {isEditing ? (
                  <Switch
                    checked={currentCapabilities[item.key]}
                    onCheckedChange={(checked) =>
                      setEditedCapabilities(prev => ({ ...prev, [item.key]: checked }))
                    }
                  />
                ) : currentCapabilities[item.key] ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-500" />
                )}
              </div>
              <p className="text-sm text-muted-foreground">{item.description}</p>
              <div className="mt-2">
                {currentCapabilities[item.key] ? (
                  <span className="text-xs font-medium text-green-600">Available</span>
                ) : (
                  <span className="text-xs font-medium text-red-500">Not Available</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
