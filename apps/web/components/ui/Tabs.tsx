// Pill tabs: a bordered track with the active tab filled light blue.
export default function Tabs<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="tablist" className="inline-flex gap-1 rounded-full bg-white p-1 shadow-[inset_0_0_0_1px_#000]">
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={`h-9 rounded-full px-[18px] text-sm font-medium text-black transition-colors duration-[120ms] ${
              active ? "bg-brand" : "bg-transparent"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
