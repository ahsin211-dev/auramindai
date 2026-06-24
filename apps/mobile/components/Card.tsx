import { View, Text, type ViewProps } from 'react-native';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = '', ...props }: CardProps) {
  return (
    <View
      className={`rounded-3xl bg-wellness-card p-5 shadow-sm border border-wellness-border ${className}`}
      {...props}
    >
      {children}
    </View>
  );
}

export function CardTitle({ children }: { children: React.ReactNode }) {
  return <Text className="text-lg font-semibold text-wellness-text mb-2">{children}</Text>;
}

export function CardDescription({ children }: { children: React.ReactNode }) {
  return <Text className="text-sm text-wellness-muted leading-5">{children}</Text>;
}
