"use client"

import * as React from "react"
import { Calendar as CalendarIcon } from "lucide-react"
import { DateRange } from "react-day-picker"
import { format } from "date-fns"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface DateRangePickerProps {
  dateRange?: DateRange
  onDateRangeChange: (range: DateRange | undefined) => void
  presets?: { label: string; value: string; getRange: () => DateRange }[]
  placeholder?: string
}

export function DateRangePicker({
  dateRange,
  onDateRangeChange,
  presets = [],
  placeholder = "Pick a date range",
}: DateRangePickerProps) {
  const [selectedPreset, setSelectedPreset] = React.useState<string>("custom")
  const [open, setOpen] = React.useState(false)

  // Helper to normalize date to midnight (remove time component)
  const normalizeDate = React.useCallback((date: Date): Date => {
    const normalized = new Date(date)
    normalized.setHours(0, 0, 0, 0)
    return normalized
  }, [])

  // Helper function to compare dates (ignoring time)
  const areDatesEqual = (date1: Date | undefined, date2: Date | undefined): boolean => {
    if (!date1 || !date2) return false
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    )
  }

  // Detect which preset matches the current dateRange
  React.useEffect(() => {
    if (!dateRange?.from || !dateRange?.to) {
      setSelectedPreset("custom")
      return
    }

    const matchingPreset = presets.find((preset) => {
      const presetRange = preset.getRange()
      return (
        areDatesEqual(dateRange.from, presetRange.from) &&
        areDatesEqual(dateRange.to, presetRange.to)
      )
    })

    if (matchingPreset) {
      setSelectedPreset(matchingPreset.value)
    } else {
      setSelectedPreset("custom")
    }
  }, [dateRange, presets])

  const handlePresetChange = (value: string) => {
    setSelectedPreset(value)
    if (value === "custom") return
    
    const preset = presets.find((p) => p.value === value)
    if (preset) {
      const presetRange = preset.getRange()
      // Normalize dates before passing to parent
      const normalizedRange: DateRange = {
        from: presetRange.from ? normalizeDate(presetRange.from) : undefined,
        to: presetRange.to ? normalizeDate(presetRange.to) : undefined,
      }
      onDateRangeChange(normalizedRange)
      setOpen(false) // Close popover when preset is selected
    }
  }

  const handleDateSelect = (range: DateRange | undefined) => {
    setSelectedPreset("custom")
    // Normalize dates before passing to parent
    const normalizedRange: DateRange | undefined = range
      ? {
          from: range.from ? normalizeDate(range.from) : undefined,
          to: range.to ? normalizeDate(range.to) : undefined,
        }
      : undefined
    onDateRangeChange(normalizedRange)
    // Close popover when a complete range is selected (both from and to dates)
    if (normalizedRange?.from && normalizedRange?.to) {
      setOpen(false)
    }
  }

  // Memoize normalized dateRange to ensure stable references for Calendar
  const normalizedDateRange = React.useMemo(() => {
    if (!dateRange) return undefined
    return {
      from: dateRange.from ? normalizeDate(dateRange.from) : undefined,
      to: dateRange.to ? normalizeDate(dateRange.to) : undefined,
    }
  }, [dateRange, normalizeDate])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal",
            !dateRange && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {dateRange?.from ? (
            dateRange.to ? (
              <>
                {format(dateRange.from, "LLL dd, y")} -{" "}
                {format(dateRange.to, "LLL dd, y")}
              </>
            ) : (
              format(dateRange.from, "LLL dd, y")
            )
          ) : (
            <span>{placeholder}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="flex flex-col sm:flex-row">
          {presets.length > 0 && (
            <div className="border-b sm:border-b-0 sm:border-r p-3">
              <div className="space-y-2">
                <p className="text-sm font-medium mb-2">Quick Select</p>
                {presets.map((preset) => (
                  <Button
                    key={preset.value}
                    variant={selectedPreset === preset.value ? "default" : "ghost"}
                    className="w-full justify-start"
                    size="sm"
                    onClick={() => handlePresetChange(preset.value)}
                  >
                    {preset.label}
                  </Button>
                ))}
                <Button
                  variant={selectedPreset === "custom" ? "default" : "ghost"}
                  className="w-full justify-start"
                  size="sm"
                  onClick={() => setSelectedPreset("custom")}
                >
                  Custom Range
                </Button>
              </div>
            </div>
          )}
          <div className="p-3">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={normalizedDateRange?.from}
              selected={normalizedDateRange}
              onSelect={handleDateSelect}
              numberOfMonths={normalizedDateRange?.from && normalizedDateRange?.to ? 2 : 1}
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

