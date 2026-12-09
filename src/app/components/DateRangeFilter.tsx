import { useState } from "react";
import { CalendarDays } from "lucide-react";
import type { DateRange } from "../utils/transaction";

interface DateRangeFilterProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

const inputClass =
  "w-full rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:border-blue-500 [color-scheme:dark]";

export function DateRangeFilter({ value, onChange }: DateRangeFilterProps) {
  const [draft, setDraft] = useState<DateRange>(value);
  const [error, setError] = useState("");

  const apply = () => {
    if (draft.start && draft.end && draft.start > draft.end) {
      setError("Tanggal mulai tidak boleh setelah tanggal akhir.");
      return;
    }
    setError("");
    onChange(draft);
  };

  const reset = () => {
    const empty = { start: "", end: "" };
    setDraft(empty);
    setError("");
    onChange(empty);
  };

  return (
    <div className="no-print rounded-xl border border-gray-800 bg-gray-950 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="mb-1 flex items-center gap-2 text-xs text-gray-400">
            <CalendarDays className="h-3.5 w-3.5" />
            Tanggal mulai
          </span>
          <input
            type="date"
            value={draft.start}
            onChange={(event) => setDraft({ ...draft, start: event.target.value })}
            className={inputClass}
          />
        </label>
        <label className="flex-1">
          <span className="mb-1 flex items-center gap-2 text-xs text-gray-400">
            <CalendarDays className="h-3.5 w-3.5" />
            Tanggal akhir
          </span>
          <input
            type="date"
            value={draft.end}
            onChange={(event) => setDraft({ ...draft, end: event.target.value })}
            className={inputClass}
          />
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={apply}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm text-white transition hover:bg-blue-700"
          >
            Terapkan
          </button>
          <button
            type="button"
            onClick={reset}
            className="rounded-lg border border-gray-700 bg-gray-900 px-5 py-2 text-sm text-gray-300 transition hover:bg-gray-800"
          >
            Reset
          </button>
        </div>
      </div>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
    </div>
  );
}
