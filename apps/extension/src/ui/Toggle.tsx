interface ToggleProps {
  pressed: boolean;
  label: string;
  disabled?: boolean;
  title?: string | undefined;
  onChange: (next: boolean) => void;
}

export function ExscindToggle({ pressed, label, disabled = false, title, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      className="toggle"
      role="switch"
      aria-checked={pressed}
      aria-label={label}
      disabled={disabled}
      title={title}
      onClick={() => onChange(!pressed)}
    >
      <span className="knob" />
    </button>
  );
}
