import styles from './player-count-control.module.css';
import {
  maxPlayers,
  minPlayers,
} from '@/domain/entities/lobby/model/lobby-settings';
import { cn } from '@/presentation/lib/cn';
import { Field } from '@/presentation/ui/Field';
import { Slider } from '@/presentation/ui/Slider';

const marks = Array.from(
  { length: maxPlayers - minPlayers + 1 },
  (_, index) => minPlayers + index,
);

function valueToPercent(value: number) {
  return ((value - minPlayers) / (maxPlayers - minPlayers)) * 100;
}

interface Props {
  value: number;
  onValueChange: (value: number) => void;
}

export function PlayerCountControl({ value, onValueChange }: Props) {
  return (
    <Field.Root name="maxPlayers">
      <Slider.Root
        value={value}
        onValueChange={onValueChange}
        min={minPlayers}
        max={maxPlayers}
        step={1}
        largeStep={2}
        name="maxPlayers"
        className={styles.Slider}
      >
        <Slider.Label className={styles.Label}>Максимум игроков</Slider.Label>

        <div className={styles.SliderControl}>
          <Slider.Control className={styles.Control}>
            <Slider.Track className={styles.Track}>
              <Slider.Indicator className={styles.Indicator} />
              {marks.map(mark => (
                <div
                  key={mark}
                  aria-hidden
                  className={styles.Mark}
                  style={{ left: `${valueToPercent(mark)}%` }}
                />
              ))}
              <Slider.Thumb className={styles.Thumb} aria-label="Максимум игроков" />
            </Slider.Track>
          </Slider.Control>

          <div className={styles.MarkLabels} aria-hidden>
            {marks.map(mark => (
              <span
                key={mark}
                className={cn(
                  styles.MarkLabel,
                  mark === value ? styles.MarkLabelActive : undefined,
                )}
                style={{ left: `${valueToPercent(mark)}%` }}
              >
                {mark}
              </span>
            ))}
          </div>
        </div>
      </Slider.Root>
    </Field.Root>
  );
}
