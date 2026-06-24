import { Accelerometer } from 'expo-sensors';
import { api } from './api';

let subscription: { remove: () => void } | null = null;
let lastTriggerTime = 0;
const COOLDOWN_MS = 30000;

export function startMotionListener(onGreeting?: (greeting: string) => void): void {
  if (subscription) return;

  Accelerometer.setUpdateInterval(1000);

  subscription = Accelerometer.addListener(async (data) => {
    const magnitude = Math.sqrt(data.x ** 2 + data.y ** 2 + data.z ** 2);
    const now = Date.now();

    if (magnitude > 1.5 && now - lastTriggerTime > COOLDOWN_MS) {
      lastTriggerTime = now;
      try {
        const result = await api.sendSensorEvent({
          eventType: 'motion',
          metadata: { magnitude },
        }) as { greeting?: string };
        if (result.greeting && onGreeting) {
          onGreeting(result.greeting);
        }
      } catch {
        // Motion events are non-critical
      }
    }
  });
}

export function stopMotionListener(): void {
  subscription?.remove();
  subscription = null;
}

export async function triggerAppOpenGreeting(): Promise<string | null> {
  try {
    const result = await api.sendSensorEvent({
      eventType: 'app_open',
      metadata: { timestamp: new Date().toISOString() },
    }) as { greeting?: string };
    return result.greeting ?? null;
  } catch {
    return null;
  }
}
