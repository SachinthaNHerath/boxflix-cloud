import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AdvancedFilters as Filters, countries } from "@/lib/tmdb";
import { Badge } from "@/components/ui/badge";

interface Props {
  value: Filters;
  onChange: (next: Filters) => void;
  showRuntime?: boolean; // movies only
}

const CURRENT_YEAR = new Date().getFullYear();
const MIN_YEAR = 1950;

const countFilters = (f: Filters) =>
  [
    f.yearFrom && f.yearFrom !== MIN_YEAR,
    f.yearTo && f.yearTo !== CURRENT_YEAR,
    f.minRating && f.minRating > 0,
    f.runtimeFrom && f.runtimeFrom > 0,
    f.runtimeTo && f.runtimeTo > 0,
    f.country,
  ].filter(Boolean).length;

const AdvancedFiltersPanel = ({ value, onChange, showRuntime = true }: Props) => {
  const [draft, setDraft] = useState<Filters>(value);
  const [open, setOpen] = useState(false);

  const activeCount = countFilters(value);

  const apply = () => {
    onChange(draft);
    setOpen(false);
  };

  const reset = () => {
    const empty: Filters = {};
    setDraft(empty);
    onChange(empty);
  };

  const yearFrom = draft.yearFrom ?? MIN_YEAR;
  const yearTo = draft.yearTo ?? CURRENT_YEAR;
  const minRating = draft.minRating ?? 0;
  const runtimeFrom = draft.runtimeFrom ?? 0;
  const runtimeTo = draft.runtimeTo ?? 240;

  return (
    <Popover open={open} onOpenChange={(v) => { setOpen(v); if (v) setDraft(value); }}>
      <PopoverTrigger asChild>
        <Button variant="secondary" className="gap-2">
          <SlidersHorizontal className="w-4 h-4" />
          Advanced
          {activeCount > 0 && (
            <Badge variant="default" className="ml-1 h-5 px-1.5 text-[10px]">
              {activeCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[340px] p-5 space-y-5" align="start">
        <div className="flex items-center justify-between">
          <h4 className="font-display font-semibold">Advanced filters</h4>
          {activeCount > 0 && (
            <Button variant="ghost" size="sm" onClick={reset} className="h-7 px-2 text-xs">
              <X className="w-3 h-3 mr-1" /> Clear
            </Button>
          )}
        </div>

        {/* Year range */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Year range</span>
            <span className="font-medium tabular-nums">{yearFrom} – {yearTo}</span>
          </div>
          <Slider
            min={MIN_YEAR}
            max={CURRENT_YEAR}
            step={1}
            value={[yearFrom, yearTo]}
            onValueChange={([from, to]) =>
              setDraft((d) => ({ ...d, yearFrom: from, yearTo: to }))
            }
          />
        </div>

        {/* Min rating */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Min. rating</span>
            <span className="font-medium tabular-nums">{minRating.toFixed(1)} ★</span>
          </div>
          <Slider
            min={0}
            max={9}
            step={0.5}
            value={[minRating]}
            onValueChange={([v]) => setDraft((d) => ({ ...d, minRating: v }))}
          />
        </div>

        {/* Runtime (movies only) */}
        {showRuntime && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Runtime (min)</span>
              <span className="font-medium tabular-nums">
                {runtimeFrom} – {runtimeTo === 240 ? "240+" : runtimeTo}
              </span>
            </div>
            <Slider
              min={0}
              max={240}
              step={10}
              value={[runtimeFrom, runtimeTo]}
              onValueChange={([from, to]) =>
                setDraft((d) => ({
                  ...d,
                  runtimeFrom: from || undefined,
                  runtimeTo: to === 240 ? undefined : to,
                }))
              }
            />
          </div>
        )}

        {/* Country */}
        <div className="space-y-2">
          <div className="text-sm text-muted-foreground">Country</div>
          <Select
            value={draft.country || "all"}
            onValueChange={(v) =>
              setDraft((d) => ({ ...d, country: v === "all" ? undefined : v }))
            }
          >
            <SelectTrigger className="bg-secondary/50">
              <SelectValue placeholder="Any country" />
            </SelectTrigger>
            <SelectContent className="max-h-[260px]">
              {countries.map((c) => (
                <SelectItem key={c.code || "all"} value={c.code || "all"}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={apply} className="shadow-glow">
            Apply
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default AdvancedFiltersPanel;