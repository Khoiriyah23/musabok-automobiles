export const inputClass = "min-h-13 w-full rounded-lg border border-line bg-card px-4";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid content-start gap-1">
      {label}
      {children}
      {hint && <span className="text-muted">{hint}</span>}
    </label>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-card p-5 sm:p-6">
      <h2 className="mb-5 text-2xl">{title}</h2>
      {children}
    </section>
  );
}

type Details = {
  name: string;
  summary: string;
  seats: number | null;
  gearbox: string | null;
  fuel: string | null;
  boot: string;
};

const empty: Details = { name: "", summary: "", seats: null, gearbox: null, fuel: null, boot: "" };

export function DetailFields({ car = empty }: { car?: Details }) {
  const choice = (name: "gearbox" | "fuel", options: string[]) => (
    <select name={name} defaultValue={car[name] ?? ""} className={inputClass}>
      <option value="">Not set</option>
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </select>
  );

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Name">
        <input name="name" required maxLength={80} defaultValue={car.name} className={inputClass} />
      </Field>
      <Field label="Seats">
        <input
          name="seats"
          inputMode="numeric"
          defaultValue={car.seats ?? ""}
          className={inputClass}
        />
      </Field>
      <Field label="Gearbox">{choice("gearbox", ["Automatic", "Manual"])}</Field>
      <Field label="Fuel">{choice("fuel", ["Petrol", "Diesel", "Hybrid", "Electric"])}</Field>
      <Field label="Luggage" hint="For example: 2 large suitcases">
        <input name="boot" maxLength={80} defaultValue={car.boot} className={inputClass} />
      </Field>
      <Field label="Who it suits" hint="One short sentence, shown under the name">
        <input name="summary" maxLength={160} defaultValue={car.summary} className={inputClass} />
      </Field>
    </div>
  );
}