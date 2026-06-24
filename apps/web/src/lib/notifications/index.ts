import { getSupabaseAdmin } from '../supabase/server';

export async function scheduleNotification(
  userId: string,
  data: {
    notificationType: string;
    scheduledTime: string;
    timezone: string;
    isActive: boolean;
  }
) {
  const supabase = getSupabaseAdmin();

  const { data: existing } = await supabase
    .from('notification_schedules')
    .select('id')
    .eq('user_id', userId)
    .eq('notification_type', data.notificationType)
    .single();

  if (existing) {
    const { data: updated, error } = await supabase
      .from('notification_schedules')
      .update({
        scheduled_time: data.scheduledTime,
        timezone: data.timezone,
        is_active: data.isActive,
      })
      .eq('id', existing.id)
      .select()
      .single();

    if (error) throw error;
    return updated;
  }

  const { data: created, error } = await supabase
    .from('notification_schedules')
    .insert({
      user_id: userId,
      notification_type: data.notificationType,
      scheduled_time: data.scheduledTime,
      timezone: data.timezone,
      is_active: data.isActive,
    })
    .select()
    .single();

  if (error) throw error;
  return created;
}

export function getTimeOfDay(): 'morning' | 'afternoon' | 'evening' | 'night' {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

export function getPersonalizedGreeting(name: string | null, timeOfDay: string): string {
  const displayName = name ?? 'friend';
  const greetings: Record<string, string[]> = {
    morning: [
      `Good morning, ${displayName}. A gentle start can set the tone for your whole day.`,
      `Hello, ${displayName}. Take a breath — you are here, and that matters.`,
    ],
    afternoon: [
      `Hello, ${displayName}. How is your day unfolding so far?`,
      `Hi, ${displayName}. A small pause can bring a lot of calm.`,
    ],
    evening: [
      `Good evening, ${displayName}. You made it through today — that is worth acknowledging.`,
      `Hello, ${displayName}. As the day winds down, be kind to yourself.`,
    ],
    night: [
      `Hello, ${displayName}. Rest is a form of care.`,
      `Hi, ${displayName}. Whatever today held, you can set it down for now.`,
    ],
  };

  const options = greetings[timeOfDay] ?? greetings.morning;
  return options[Math.floor(Math.random() * options.length)];
}
