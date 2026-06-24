import { View, Text, Pressable, ActivityIndicator, type PressableProps } from 'react-native';
import { cn } from '@/lib/utils';

interface ButtonProps extends PressableProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
  className?: string;
}

export function Button({ title, variant = 'primary', loading, className, disabled, ...props }: ButtonProps) {
  const variants = {
    primary: 'bg-aura-primary active:bg-aura-primaryLight',
    secondary: 'bg-aura-surfaceLight border border-aura-primary/30',
    ghost: 'bg-transparent',
    danger: 'bg-aura-danger/80',
  };

  return (
    <Pressable
      className={cn(
        'rounded-2xl px-6 py-4 items-center justify-center',
        variants[variant],
        (disabled || loading) && 'opacity-50',
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color="#e8eaed" />
      ) : (
        <Text className="text-aura-text font-medium text-base">{title}</Text>
      )}
    </Pressable>
  );
}

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <View className={cn('bg-aura-surface rounded-2xl p-5 border border-aura-surfaceLight/50', className)}>
      {children}
    </View>
  );
}

export function ScreenContainer({ children, className }: { children: React.ReactNode; className?: string }) {
  return <View className={cn('flex-1 bg-aura-bg px-5 pt-4', className)}>{children}</View>;
}

export function Heading({ children, className }: { children: React.ReactNode; className?: string }) {
  return <Text className={cn('text-aura-text text-2xl font-light mb-2', className)}>{children}</Text>;
}

export function Subtext({ children, className }: { children: React.ReactNode; className?: string }) {
  return <Text className={cn('text-aura-textMuted text-base leading-6', className)}>{children}</Text>;
}

export function SafetyBanner({ message }: { message: string }) {
  return (
    <View className="bg-aura-danger/20 border border-aura-danger/40 rounded-xl p-4 mb-4">
      <Text className="text-aura-danger text-sm leading-5">{message}</Text>
    </View>
  );
}
