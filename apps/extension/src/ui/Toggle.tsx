interface ToggleProps {
  pressed: boolean;
  label: string;
  onChange: (next: boolean) => void;
}

export function ExscindToggle({ pressed, label, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      className="toggle"
      role="switch"
      aria-checked={pressed}
      aria-label={label}
      onClick={() => onChange(!pressed)}
    >
      <span className="knob" />
    </button>
  );
}
