import { Slider as SliderBase } from '@base-ui/react/slider';
import styles from './slider.module.css';
import { cn } from '@/infrastructure/lib/utils';

export namespace Slider {
  export function Root<Value extends number | readonly number[]>({
    className,
    ...props
  }: SliderBase.Root.Props<Value>) {
    return (
      <SliderBase.Root<Value>
        className={cn(styles.Root, className as string)}
        {...props}
      />
    );
  }

  export function Label({ className, ...props }: SliderBase.Label.Props) {
    return (
      <SliderBase.Label
        className={cn(styles.Label, className as string)}
        {...props}
      />
    );
  }

  export function Value({ className, ...props }: SliderBase.Value.Props) {
    return (
      <SliderBase.Value
        className={cn(styles.Value, className as string)}
        {...props}
      />
    );
  }

  export function Control({ className, ...props }: SliderBase.Control.Props) {
    return (
      <SliderBase.Control
        className={cn(styles.Control, className as string)}
        {...props}
      />
    );
  }

  export function Track({ className, ...props }: SliderBase.Track.Props) {
    return (
      <SliderBase.Track
        className={cn(styles.Track, className as string)}
        {...props}
      />
    );
  }

  export function Indicator({ className, ...props }: SliderBase.Indicator.Props) {
    return (
      <SliderBase.Indicator
        className={cn(styles.Indicator, className as string)}
        {...props}
      />
    );
  }

  export function Thumb({ className, ...props }: SliderBase.Thumb.Props) {
    return (
      <SliderBase.Thumb
        className={cn(styles.Thumb, className as string)}
        {...props}
      />
    );
  }
}
