import { View, Text, Pressable, ActivityIndicator, type PressableProps } from 'react-native';

interface ButtonProps extends PressableProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  loading?: boolean;
  className?: string;
}

const variantStyles = {
  primary: 'bg-wellness-primary',
  secondary: 'bg-wellness-secondary',
  outline: 'bg-transparent border-2 border-wellness-primary',
  danger: 'bg-red-500',
};

const textStyles = {
  primary: 'text-white',
  secondary: 'text-wellness-text',
  outline: 'text-wellness-primary',
  danger: 'text-white',
};

export function Button({
  title,
  variant = 'primary',
  loading,
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <Pressable
      className={`rounded-2xl px-6 py-4 items-center justify-center ${variantStyles[variant]} ${disabled || loading ? 'opacity-50' : ''} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? '#6b8f71' : '#fff'} />
      ) : (
        <Text className={`text-base font-medium ${textStyles[variant]}`}>{title}</Text>
      )}
    </Pressable>
  );
}
