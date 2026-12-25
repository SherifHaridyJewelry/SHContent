import { Monitor, Moon, Sun } from "lucide-react";
import { ThemePreference, useTheme } from "../lib/theme";

const OPTIONS: { value: ThemePreference; label: string; Icon: typeof Sun }[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "Auto", Icon: Monitor },
];

export default function ThemeToggle() {
  const { preference, setPreference } = useTheme();

  return (
    <div className="theme-toggle">
      <p className="theme-toggle-label" id="theme-toggle-label">
        Theme
      </p>
      <div
        className="theme-toggle-group"
        role="group"
        aria-labelledby="theme-toggle-label"
      >
        {OPTIONS.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            aria-pressed={preference === value}
            title={value === "system" ? "Follow system setting" : `${label} theme`}
            onClick={() => setPreference(value)}
          >
            <Icon aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
