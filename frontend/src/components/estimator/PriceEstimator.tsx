import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Sparkles, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RoomCard } from './RoomCard';
import { EstimateSnapshot } from './EstimateSnapshot';
import { SummaryPanel } from './SummaryPanel';
import { useEstimator } from '@/hooks/useEstimator';

export function PriceEstimator() {
  const {
    rooms,
    totalEstimate,
    totalModularUnits,
    totalNonModularUnits,
    getRoomCost,
    addRoom,
    removeRoom,
    updateRoomType,
    addModularUnit,
    updateModularUnit,
    removeModularUnit,
    addNonModularUnit,
    updateNonModularUnit,
    removeNonModularUnit,
    addAccessory,
    updateAccessory,
    removeAccessory,
    resetEstimator,
  } = useEstimator();

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-6 mb-8"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-glow">
                  <Sparkles className="w-5 h-5 text-primary-foreground" />
                </div>
                <h1 className="text-2xl font-bold text-foreground">AI Price Estimator</h1>
              </div>
              <p className="text-muted-foreground max-w-2xl">
                Build your project room by room. Add modular &amp; non-modular units, choose finishes, and get instant cost estimates.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={resetEstimator}
                className="rounded-xl gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
              <Button 
                onClick={() => addRoom()}
                className="rounded-xl gap-2 gradient-primary text-primary-foreground shadow-glow hover:shadow-lg transition-shadow"
              >
                <Plus className="w-4 h-4" />
                Add Room
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Main Content Grid */}
        <div className="flex gap-6">
          {/* Rooms Column */}
          <div className="flex-1 min-w-0 space-y-6">
            <AnimatePresence mode="popLayout">
              {rooms.map((room, index) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  roomIndex={index}
                  roomCost={getRoomCost(room)}
                  onUpdateRoomType={updateRoomType}
                  onRemoveRoom={removeRoom}
                  onAddModularUnit={addModularUnit}
                  onUpdateModularUnit={updateModularUnit}
                  onRemoveModularUnit={removeModularUnit}
                  onAddNonModularUnit={addNonModularUnit}
                  onUpdateNonModularUnit={updateNonModularUnit}
                  onRemoveNonModularUnit={removeNonModularUnit}
                  onAddAccessory={addAccessory}
                  onUpdateAccessory={updateAccessory}
                  onRemoveAccessory={removeAccessory}
                />
              ))}
            </AnimatePresence>

            {rooms.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-card rounded-2xl p-12 text-center"
              >
                <p className="text-muted-foreground mb-4">No rooms added yet. Click "Add Room" to get started.</p>
                <Button 
                  onClick={() => addRoom()}
                  className="rounded-xl gap-2 gradient-primary text-primary-foreground"
                >
                  <Plus className="w-4 h-4" />
                  Add Your First Room
                </Button>
              </motion.div>
            )}

            {/* Summary Panel */}
            {rooms.length > 0 && (
              <SummaryPanel 
                rooms={rooms} 
                totalEstimate={totalEstimate}
                getRoomCost={getRoomCost}
              />
            )}
          </div>

          {/* Snapshot Sidebar */}
          <div className="w-72 flex-shrink-0 hidden lg:block">
            <EstimateSnapshot
              totalEstimate={totalEstimate}
              roomsAdded={rooms.length}
              modularUnits={totalModularUnits}
              nonModularUnits={totalNonModularUnits}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
