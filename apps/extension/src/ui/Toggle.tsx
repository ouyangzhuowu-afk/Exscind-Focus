interface ToggleProps {
  pressed: boolean;
  label: string;
  disabled?: boolean;
  onChange: (next: boolean) => void;
}

export function ExscindToggle({ pressed, label, disabled = false, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      className="toggle"
      role="switch"
      aria-checked={pressed}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!pressed)}
    >
      <span className="knob" />
    </button>
  );
}
