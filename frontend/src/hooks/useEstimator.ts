import { useState, useCallback, useMemo } from 'react';
import {
  Room,
  RoomType,
  ModularUnit,
  NonModularUnit,
  UnitAccessory,
  Accessory,
  ModularUnitType,
  NonModularUnitType,
  ModularFinisher,
  NonModularFinisher,
  Hardware,
  MODULAR_UNIT_BASE_PRICES,
  NON_MODULAR_UNIT_BASE_PRICES,
  MODULAR_FINISHER_MULTIPLIERS,
  NON_MODULAR_FINISHER_MULTIPLIERS,
  HARDWARE_PRICES,
  ACCESSORY_PRICES,
} from '@/types/estimator';

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

export function createDefaultModularUnit(): ModularUnit {
  return {
    id: generateId(),
    type: '',
    finisher: '',
    hardware: '',
    height: 0,
    width: 0,
    quantity: 1,
    accessories: [],
  };
}

export function createDefaultNonModularUnit(): NonModularUnit {
  return {
    id: generateId(),
    type: '',
    finisher: '',
    quantity: 1,
  };
}

export function createDefaultRoom(type: RoomType = 'Kitchen'): Room {
  return {
    id: generateId(),
    type,
    modularUnits: [],
    nonModularUnits: [],
  };
}

export function useEstimator() {
  const [rooms, setRooms] = useState<Room[]>([createDefaultRoom()]);

  // ==================== COST CALCULATIONS ====================
  const calculateModularUnitCost = useCallback((unit: ModularUnit): number => {
    if (!unit.type) return 0;

    const basePrice = MODULAR_UNIT_BASE_PRICES[unit.type as ModularUnitType] || 0;
    const finisherMultiplier = unit.finisher
      ? MODULAR_FINISHER_MULTIPLIERS[unit.finisher as ModularFinisher] || 1
      : 1;
    const hardwarePrice = unit.hardware
      ? HARDWARE_PRICES[unit.hardware as Hardware] || 0
      : 0;

    const accessoryCost = unit.accessories.reduce((acc, a) => {
      return acc + (ACCESSORY_PRICES[a.name] || 0) * a.quantity;
    }, 0);

    // Size factor based on dimensions (base reference: 7ft x 4ft = 28 sq ft)
    const sizeFactor = unit.height && unit.width
      ? (unit.height * unit.width) / 28
      : 1;

    return Math.round((basePrice * finisherMultiplier * sizeFactor + hardwarePrice + accessoryCost) * unit.quantity);
  }, []);

  const calculateNonModularUnitCost = useCallback((unit: NonModularUnit): number => {
    if (!unit.type) return 0;

    const basePrice = NON_MODULAR_UNIT_BASE_PRICES[unit.type as NonModularUnitType] || 0;
    const finisherMultiplier = unit.finisher
      ? NON_MODULAR_FINISHER_MULTIPLIERS[unit.finisher as NonModularFinisher] || 1
      : 1;

    return Math.round(basePrice * finisherMultiplier * unit.quantity);
  }, []);

  const getRoomCost = useCallback((room: Room): number => {
    const modularCost = room.modularUnits.reduce((acc, unit) => acc + calculateModularUnitCost(unit), 0);
    const nonModularCost = room.nonModularUnits.reduce((acc, unit) => acc + calculateNonModularUnitCost(unit), 0);
    return modularCost + nonModularCost;
  }, [calculateModularUnitCost, calculateNonModularUnitCost]);

  const totalEstimate = useMemo(() => {
    return rooms.reduce((acc, room) => acc + getRoomCost(room), 0);
  }, [rooms, getRoomCost]);

  const totalModularUnits = useMemo(() => {
    return rooms.reduce((acc, room) => acc + room.modularUnits.filter(u => u.type).length, 0);
  }, [rooms]);

  const totalNonModularUnits = useMemo(() => {
    return rooms.reduce((acc, room) => acc + room.nonModularUnits.filter(u => u.type).length, 0);
  }, [rooms]);

  // ==================== ROOM OPERATIONS ====================
  const addRoom = useCallback((type: RoomType = 'Kitchen') => {
    setRooms(prev => [...prev, createDefaultRoom(type)]);
  }, []);

  const removeRoom = useCallback((roomId: string) => {
    setRooms(prev => prev.filter(r => r.id !== roomId));
  }, []);

  const updateRoomType = useCallback((roomId: string, type: RoomType) => {
    setRooms(prev => prev.map(room => {
      if (room.id !== roomId) return room;
      // Reset units when room type changes
      return {
        ...room,
        type,
        modularUnits: [],
        nonModularUnits: [],
      };
    }));
  }, []);

  // ==================== MODULAR UNIT OPERATIONS ====================
  const addModularUnit = useCallback((roomId: string) => {
    setRooms(prev => prev.map(room => {
      if (room.id !== roomId) return room;
      return { ...room, modularUnits: [...room.modularUnits, createDefaultModularUnit()] };
    }));
  }, []);

  const updateModularUnit = useCallback((roomId: string, unitId: string, updates: Partial<ModularUnit>) => {
    setRooms(prev => prev.map(room => {
      if (room.id !== roomId) return room;
      return {
        ...room,
        modularUnits: room.modularUnits.map(u => u.id === unitId ? { ...u, ...updates } : u),
      };
    }));
  }, []);

  const removeModularUnit = useCallback((roomId: string, unitId: string) => {
    setRooms(prev => prev.map(room => {
      if (room.id !== roomId) return room;
      return { ...room, modularUnits: room.modularUnits.filter(u => u.id !== unitId) };
    }));
  }, []);

  // ==================== NON-MODULAR UNIT OPERATIONS ====================
  const addNonModularUnit = useCallback((roomId: string) => {
    setRooms(prev => prev.map(room => {
      if (room.id !== roomId) return room;
      return { ...room, nonModularUnits: [...room.nonModularUnits, createDefaultNonModularUnit()] };
    }));
  }, []);

  const updateNonModularUnit = useCallback((roomId: string, unitId: string, updates: Partial<NonModularUnit>) => {
    setRooms(prev => prev.map(room => {
      if (room.id !== roomId) return room;
      return {
        ...room,
        nonModularUnits: room.nonModularUnits.map(u => u.id === unitId ? { ...u, ...updates } : u),
      };
    }));
  }, []);

  const removeNonModularUnit = useCallback((roomId: string, unitId: string) => {
    setRooms(prev => prev.map(room => {
      if (room.id !== roomId) return room;
      return { ...room, nonModularUnits: room.nonModularUnits.filter(u => u.id !== unitId) };
    }));
  }, []);

  // ==================== ACCESSORY OPERATIONS ====================
  const addAccessory = useCallback((roomId: string, unitId: string, defaultAccessory: Accessory) => {
    const newAccessory: UnitAccessory = {
      id: generateId(),
      name: defaultAccessory,
      quantity: 1,
    };

    setRooms(prev => prev.map(room => {
      if (room.id !== roomId) return room;
      return {
        ...room,
        modularUnits: room.modularUnits.map(u =>
          u.id === unitId ? { ...u, accessories: [...u.accessories, newAccessory] } : u
        ),
      };
    }));
  }, []);

  const updateAccessory = useCallback((
    roomId: string,
    unitId: string,
    accessoryId: string,
    updates: Partial<UnitAccessory>
  ) => {
    setRooms(prev => prev.map(room => {
      if (room.id !== roomId) return room;
      return {
        ...room,
        modularUnits: room.modularUnits.map(u =>
          u.id === unitId
            ? { ...u, accessories: u.accessories.map(a => a.id === accessoryId ? { ...a, ...updates } : a) }
            : u
        ),
      };
    }));
  }, []);

  const removeAccessory = useCallback((roomId: string, unitId: string, accessoryId: string) => {
    setRooms(prev => prev.map(room => {
      if (room.id !== roomId) return room;
      return {
        ...room,
        modularUnits: room.modularUnits.map(u =>
          u.id === unitId
            ? { ...u, accessories: u.accessories.filter(a => a.id !== accessoryId) }
            : u
        ),
      };
    }));
  }, []);

  // ==================== RESET ====================
  const resetEstimator = useCallback(() => {
    setRooms([createDefaultRoom()]);
  }, []);

  return {
    rooms,
    totalEstimate,
    totalModularUnits,
    totalNonModularUnits,
    getRoomCost,
    calculateModularUnitCost,
    calculateNonModularUnitCost,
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
  };
}
