/**
 * Browser WebGL context slot coordinator.
 * Ensures at most MAX_DESKTOP_WEBGL_SLOTS (2) live WebGL contexts exist
 * simultaneously across the page (e.g., MentamarkGlobe + one Silk/Hero shader).
 */

export const MAX_DESKTOP_WEBGL_SLOTS = 2;

type SlotEntry = {
  id: string;
  priority: number;
  evict: () => void;
};

type SlotListener = () => void;

const activeSlots = new Map<string, SlotEntry>();
const listeners = new Set<SlotListener>();
let notifyScheduled = false;

function scheduleNotify() {
  if (notifyScheduled || listeners.size === 0) return;
  notifyScheduled = true;
  queueMicrotask(() => {
    notifyScheduled = false;
    for (const listener of listeners) {
      listener();
    }
  });
}

export function acquireWebglSlot(
  id: string,
  priority: number,
  evict: () => void,
): boolean {
  const existing = activeSlots.get(id);
  if (existing) {
    existing.priority = priority;
    existing.evict = evict;
    return true;
  }

  if (activeSlots.size >= MAX_DESKTOP_WEBGL_SLOTS) {
    let lowest: SlotEntry | null = null;
    for (const entry of activeSlots.values()) {
      if (!lowest || entry.priority < lowest.priority) {
        lowest = entry;
      }
    }
    if (!lowest || lowest.priority >= priority) {
      return false;
    }
    activeSlots.delete(lowest.id);
    try {
      lowest.evict();
    } catch {
      // Ignore cleanup errors during eviction
    }
  }

  activeSlots.set(id, { id, priority, evict });
  return true;
}

export function releaseWebglSlot(id: string): void {
  if (!activeSlots.delete(id)) return;
  scheduleNotify();
}

export function subscribeWebglSlots(listener: SlotListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getActiveWebglSlotCount(): number {
  return activeSlots.size;
}
