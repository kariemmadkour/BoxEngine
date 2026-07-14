interface EntityChipsProps {
  label: string;
  entities: string[];
}

function EntityChips({ label, entities }: EntityChipsProps) {
  if (entities.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-text-secondary text-xs">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {entities.map((e) => (
          <span
            key={e}
            className="border-border bg-surface-hover text-text-primary rounded-full border px-2.5 py-1 text-xs font-medium"
          >
            {e}
          </span>
        ))}
      </div>
    </div>
  );
}

export { EntityChips };
