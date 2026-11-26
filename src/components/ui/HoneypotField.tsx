'use client';

interface HoneypotFieldProps {
  value: string;
  onChange: (val: string) => void;
  name?: string;
}

/**
 * Invisible Form Honeypot: tersembunyi via CSS & aksesibilitas.
 * Jika diisi oleh bot otomatis, backend akan menolak request dan mencatat ke febi_sec_honeypot_logs.
 */
export function HoneypotField({
  value,
  onChange,
  name = 'website_url',
}: HoneypotFieldProps) {
  return (
    <div className="hp-trap-field" aria-hidden="true">
      <label htmlFor={`hp-${name}`}>Website</label>
      <input
        id={`hp-${name}`}
        name={name}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
