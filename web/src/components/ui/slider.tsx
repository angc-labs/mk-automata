import * as React from 'react';
import { cn } from '@/lib/utils';

export interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

// control deslizante para velocidad de reproduccion
export function Slider({
  className,
  value,
  onValueChange,
  min = 100,
  max = 2000,
  step = 100,
  ...props
}: SliderProps) {
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onValueChange(Number(e.target.value))}
      className={cn(
        'w-full h-1.5 bg-muted rounded-lg appearance-none cursor-pointer accent-primary',
        className
      )}
      {...props}
    />
  );
}
