import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Plus, X, Layers, Package } from 'lucide-react';
import { 
  Room, 
  ModularUnit, 
  NonModularUnit, 
  RoomType,
  ModularUnitType,
  NonModularUnitType,
  ModularFinisher,
  NonModularFinisher,
  Hardware,
  Accessory,
  UnitAccessory,
  ROOM_TYPES,
  ROOM_MODULAR_UNITS,
  ROOM_NON_MODULAR_UNITS,
  ROOM_MODULAR_FINISHERS,
  ROOM_NON_MODULAR_FINISHERS,
  ROOM_ACCESSORIES,
  HARDWARE_OPTIONS,
} from '@/types/estimator';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface RoomCardProps {
  room: Room;
  roomIndex: number;
  roomCost: number;
  onUpdateRoomType: (roomId: string, type: RoomType) => void;
  onRemoveRoom: (roomId: string) => void;
  onAddModularUnit: (roomId: string) => void;
  onUpdateModularUnit: (roomId: string, unitId: string, updates: Partial<ModularUnit>) => void;
  onRemoveModularUnit: (roomId: string, unitId: string) => void;
  onAddNonModularUnit: (roomId: string) => void;
  onUpdateNonModularUnit: (roomId: string, unitId: string, updates: Partial<NonModularUnit>) => void;
  onRemoveNonModularUnit: (roomId: string, unitId: string) => void;
  onAddAccessory: (roomId: string, unitId: string, defaultAccessory: Accessory) => void;
  onUpdateAccessory: (roomId: string, unitId: string, accessoryId: string, updates: Partial<UnitAccessory>) => void;
  onRemoveAccessory: (roomId: string, unitId: string, accessoryId: string) => void;
}

export const RoomCard = forwardRef<HTMLDivElement, RoomCardProps>(({
  room,
  roomIndex,
  roomCost,
  onUpdateRoomType,
  onRemoveRoom,
  onAddModularUnit,
  onUpdateModularUnit,
  onRemoveModularUnit,
  onAddNonModularUnit,
  onUpdateNonModularUnit,
  onRemoveNonModularUnit,
  onAddAccessory,
  onUpdateAccessory,
  onRemoveAccessory,
}, ref) => {
  const modularUnits = ROOM_MODULAR_UNITS[room.type] || [];
  const nonModularUnits = ROOM_NON_MODULAR_UNITS[room.type] || [];
  const modularFinishers = ROOM_MODULAR_FINISHERS[room.type] || [];
  const nonModularFinishers = ROOM_NON_MODULAR_FINISHERS[room.type] || [];
  const accessories = ROOM_ACCESSORIES[room.type] || [];

  const hasUnits = room.modularUnits.length > 0 || room.nonModularUnits.length > 0;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="glass-card rounded-2xl overflow-hidden"
    >
      {/* Room Header */}
      <div className="p-5 border-b border-border/50 flex items-center justify-between bg-gradient-to-r from-muted/30 to-transparent">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <span className="text-primary font-bold">{roomIndex + 1}</span>
          </div>
          <div>
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Room</span>
            <div className="flex items-center gap-3 mt-1">
              <Select
                value={room.type}
                onValueChange={(value) => onUpdateRoomType(room.id, value as RoomType)}
              >
                <SelectTrigger className="w-[180px] bg-card border-border/50 rounded-xl h-9">
                  <SelectValue placeholder="Select room type" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border rounded-xl max-h-[300px]">
                  {ROOM_TYPES.map((type) => (
                    <SelectItem key={type} value={type} className="rounded-lg">
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-primary mr-2">
            ₹{roomCost.toLocaleString('en-IN')}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRemoveRoom(room.id)}
            className="text-muted-foreground hover:text-destructive rounded-xl"
          >
            Remove
          </Button>
        </div>
      </div>

      {/* Add Unit Buttons */}
      <div className="px-5 pt-4 flex gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onAddModularUnit(room.id)}
          className="rounded-xl gap-2 flex-1"
          disabled={modularUnits.length === 0}
        >
          <Layers className="w-4 h-4" />
          Add Modular Unit
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onAddNonModularUnit(room.id)}
          className="rounded-xl gap-2 flex-1"
          disabled={nonModularUnits.length === 0}
        >
          <Package className="w-4 h-4" />
          Add Non-Modular Unit
        </Button>
      </div>

      {/* Units Content */}
      <div className="p-5 space-y-4">
        {!hasUnits && (
          <div className="text-center py-6 text-muted-foreground bg-muted/20 rounded-xl">
            <p className="text-sm">No units added. Click above to add modular or non-modular units.</p>
          </div>
        )}

        {/* Modular Units */}
        {room.modularUnits.map((unit, unitIndex) => (
          <ModularUnitSection
            key={unit.id}
            unit={unit}
            unitIndex={unitIndex}
            availableUnits={modularUnits}
            availableFinishers={modularFinishers}
            availableAccessories={accessories}
            onUpdate={(updates) => onUpdateModularUnit(room.id, unit.id, updates)}
            onRemove={() => onRemoveModularUnit(room.id, unit.id)}
            onAddAccessory={(defaultAcc) => onAddAccessory(room.id, unit.id, defaultAcc)}
            onUpdateAccessory={(accId, updates) => onUpdateAccessory(room.id, unit.id, accId, updates)}
            onRemoveAccessory={(accId) => onRemoveAccessory(room.id, unit.id, accId)}
          />
        ))}

        {/* Non-Modular Units */}
        {room.nonModularUnits.map((unit, unitIndex) => (
          <NonModularUnitSection
            key={unit.id}
            unit={unit}
            unitIndex={unitIndex}
            availableUnits={nonModularUnits}
            availableFinishers={nonModularFinishers}
            onUpdate={(updates) => onUpdateNonModularUnit(room.id, unit.id, updates)}
            onRemove={() => onRemoveNonModularUnit(room.id, unit.id)}
          />
        ))}
      </div>
    </motion.div>
  );
});

RoomCard.displayName = 'RoomCard';

// ==================== MODULAR UNIT SECTION ====================
interface ModularUnitSectionProps {
  unit: ModularUnit;
  unitIndex: number;
  availableUnits: ModularUnitType[];
  availableFinishers: ModularFinisher[];
  availableAccessories: Accessory[];
  onUpdate: (updates: Partial<ModularUnit>) => void;
  onRemove: () => void;
  onAddAccessory: (defaultAccessory: Accessory) => void;
  onUpdateAccessory: (accessoryId: string, updates: Partial<UnitAccessory>) => void;
  onRemoveAccessory: (accessoryId: string) => void;
}

function ModularUnitSection({
  unit,
  availableUnits,
  availableFinishers,
  availableAccessories,
  onUpdate,
  onRemove,
  onAddAccessory,
  onUpdateAccessory,
  onRemoveAccessory,
}: ModularUnitSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <h4 className="font-semibold text-foreground text-sm">Modular Unit</h4>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onRemove}
          className="w-7 h-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Unit Fields - Row 1 */}
      <div className="grid grid-cols-4 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Unit Type</label>
          <Select
            value={unit.type || ''}
            onValueChange={(value) => onUpdate({ type: value as ModularUnitType })}
          >
            <SelectTrigger className="bg-card border-border/50 rounded-xl h-9 text-sm">
              <SelectValue placeholder="Select unit" />
            </SelectTrigger>
            <SelectContent className="bg-card border-border rounded-xl max-h-[250px]">
              {availableUnits.map((type) => (
                <SelectItem key={type} value={type} className="rounded-lg text-sm">
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Finisher</label>
          <Select
            value={unit.finisher || ''}
            onValueChange={(value) => onUpdate({ finisher: value as ModularFinisher })}
          >
            <SelectTrigger className="bg-card border-border/50 rounded-xl h-9 text-sm">
              <SelectValue placeholder="Select finish" />
            </SelectTrigger>
            <SelectContent className="bg-card border-border rounded-xl max-h-[250px]">
              {availableFinishers.map((finisher) => (
                <SelectItem key={finisher} value={finisher} className="rounded-lg text-sm">
                  {finisher}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Hardware</label>
          <Select
            value={unit.hardware || ''}
            onValueChange={(value) => onUpdate({ hardware: value as Hardware })}
          >
            <SelectTrigger className="bg-card border-border/50 rounded-xl h-9 text-sm">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent className="bg-card border-border rounded-xl">
              {HARDWARE_OPTIONS.map((hw) => (
                <SelectItem key={hw} value={hw} className="rounded-lg text-sm">
                  {hw}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Quantity</label>
          <Input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={unit.quantity || ''}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '');
              onUpdate({ quantity: parseInt(val) || 1 });
            }}
            className="bg-card border-border/50 rounded-xl h-9 text-sm text-center"
          />
        </div>
      </div>

      {/* Dimensions Row */}
      <div className="grid grid-cols-4 gap-3">
        <div className="col-span-2 space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Dimensions (ft)</label>
          <div className="flex gap-2">
            <Input
              type="number"
              step="0.5"
              min={0}
              value={unit.height || ''}
              onChange={(e) => onUpdate({ height: parseFloat(e.target.value) || 0 })}
              placeholder="Height"
              className="bg-card border-border/50 rounded-xl h-9 text-sm"
            />
            <span className="flex items-center text-muted-foreground">×</span>
            <Input
              type="number"
              step="0.5"
              min={0}
              value={unit.width || ''}
              onChange={(e) => onUpdate({ width: parseFloat(e.target.value) || 0 })}
              placeholder="Width"
              className="bg-card border-border/50 rounded-xl h-9 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Accessories */}
      {availableAccessories.length > 0 && (
        <div className="space-y-3 pt-3 border-t border-border/30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Accessories</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onAddAccessory(availableAccessories[0])}
              className="text-primary hover:text-primary/80 hover:bg-primary/5 rounded-lg gap-1 h-7 px-2"
            >
              <Plus className="w-3 h-3" />
              <span className="text-xs">Add</span>
            </Button>
          </div>

          <div className="space-y-2">
            {unit.accessories.map((acc) => (
              <div key={acc.id} className="grid grid-cols-[1fr_80px_32px] items-center gap-3">
                <Select
                  value={acc.name}
                  onValueChange={(value) => onUpdateAccessory(acc.id, { name: value as Accessory })}
                >
                  <SelectTrigger className="bg-card border-border/50 rounded-xl h-9 text-sm w-full">
                    <SelectValue placeholder="Select accessory" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border rounded-xl max-h-[200px] z-50">
                    {availableAccessories.map((accessory) => (
                      <SelectItem key={accessory} value={accessory} className="rounded-lg text-sm">
                        {accessory}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={acc.quantity}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    onUpdateAccessory(acc.id, { quantity: parseInt(val) || 1 });
                  }}
                  className="bg-card border-border/50 rounded-xl h-9 text-sm text-center"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onRemoveAccessory(acc.id)}
                  className="w-8 h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
                >
                  <X className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

// ==================== NON-MODULAR UNIT SECTION ====================
interface NonModularUnitSectionProps {
  unit: NonModularUnit;
  unitIndex: number;
  availableUnits: NonModularUnitType[];
  availableFinishers: NonModularFinisher[];
  onUpdate: (updates: Partial<NonModularUnit>) => void;
  onRemove: () => void;
}

function NonModularUnitSection({
  unit,
  availableUnits,
  availableFinishers,
  onUpdate,
  onRemove,
}: NonModularUnitSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-amber-500" />
          <h4 className="font-semibold text-foreground text-sm">Non-Modular Unit</h4>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onRemove}
          className="w-7 h-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Unit Fields */}
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Unit Type</label>
          <Select
            value={unit.type || ''}
            onValueChange={(value) => onUpdate({ type: value as NonModularUnitType })}
          >
            <SelectTrigger className="bg-card border-border/50 rounded-xl h-9 text-sm">
              <SelectValue placeholder="Select unit" />
            </SelectTrigger>
            <SelectContent className="bg-card border-border rounded-xl max-h-[250px]">
              {availableUnits.map((type) => (
                <SelectItem key={type} value={type} className="rounded-lg text-sm">
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Finisher</label>
          <Select
            value={unit.finisher || ''}
            onValueChange={(value) => onUpdate({ finisher: value as NonModularFinisher })}
          >
            <SelectTrigger className="bg-card border-border/50 rounded-xl h-9 text-sm">
              <SelectValue placeholder="Select finish" />
            </SelectTrigger>
            <SelectContent className="bg-card border-border rounded-xl max-h-[250px]">
              {availableFinishers.map((finisher) => (
                <SelectItem key={finisher} value={finisher} className="rounded-lg text-sm">
                  {finisher}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Quantity</label>
          <Input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={unit.quantity || ''}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '');
              onUpdate({ quantity: parseInt(val) || 1 });
            }}
            className="bg-card border-border/50 rounded-xl h-9 text-sm text-center"
          />
        </div>
      </div>
    </motion.div>
  );
}
