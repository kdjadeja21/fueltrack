"use client"

import * as React from "react"
import { Calendar as CalendarIcon } from "lucide-react"
import { DateRange } from "react-day-picker"
import { format } from "date-fns"

import { cn } from "@/lib/utils"
import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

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
  const isMobile = useIsMobile()
  const [selectedPreset, setSelectedPreset] = React.useState<string>("custom")
  const [open, setOpen] = React.useState(false)
  const [draftRange, setDraftRange] = React.useState<DateRange | undefined>(
    dateRange
  )

  const normalizeDate = React.useCallback((date: Date): Date => {
    const normalized = new Date(date)
    normalized.setHours(0, 0, 0, 0)
    return normalized
  }, [])

  const areDatesEqual = (
    date1: Date | undefined,
    date2: Date | undefined
  ): boolean => {
    if (!date1 || !date2) return false
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    )
  }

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
      const normalizedRange: DateRange = {
        from: presetRange.from ? normalizeDate(presetRange.from) : undefined,
        to: presetRange.to ? normalizeDate(presetRange.to) : undefined,
      }
      setDraftRange(normalizedRange)
      onDateRangeChange(normalizedRange)
      setOpen(false)
    }
  }

  React.useEffect(() => {
    if (!open) {
      setDraftRange(dateRange)
    }
  }, [dateRange, open])

  const normalizeRange = React.useCallback(
    (range: DateRange | undefined): DateRange | undefined => {
      if (!range) return undefined
      return {
        from: range.from ? normalizeDate(range.from) : undefined,
        to: range.to ? normalizeDate(range.to) : undefined,
      }
    },
    [normalizeDate]
  )

  const handleDateSelect = (range: DateRange | undefined) => {
    setSelectedPreset("custom")
    const normalizedRange = normalizeRange(range)
    setDraftRange(normalizedRange)

    if (normalizedRange?.from && normalizedRange?.to) {
      onDateRangeChange(normalizedRange)
      setOpen(false)
    }
  }

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen)
    if (nextOpen) {
      setDraftRange(normalizeRange(dateRange))
    }
  }

  const normalizedDateRange = React.useMemo(
    () => normalizeRange(dateRange),
    [dateRange, normalizeRange]
  )

  const normalizedDraftRange = React.useMemo(
    () => normalizeRange(draftRange),
    [draftRange, normalizeRange]
  )

  const numberOfMonths =
    isMobile || !normalizedDraftRange?.from || !normalizedDraftRange?.to
      ? 1
      : 2

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !dateRange && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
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
      <PopoverContent
        align="start"
        collisionPadding={12}
        className={cn(
          "w-auto p-0",
          "max-sm:w-[min(calc(100vw-1.5rem),20rem)] max-sm:max-h-[min(85vh,32rem)] max-sm:overflow-y-auto"
        )}
      >
        <div className="flex flex-col sm:flex-row">
          {presets.length > 0 && (
            <div className="border-b p-3 sm:border-b-0 sm:border-r">
              <p className="mb-2 text-sm font-medium">Quick Select</p>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-col sm:gap-0 sm:space-y-2">
                {presets.map((preset) => (
                  <Button
                    key={preset.value}
                    variant={
                      selectedPreset === preset.value ? "default" : "ghost"
                    }
                    className="h-9 w-full justify-center px-2 text-xs sm:h-8 sm:justify-start sm:px-3 sm:text-sm"
                    size="sm"
                    onClick={() => handlePresetChange(preset.value)}
                  >
                    {preset.label}
                  </Button>
                ))}
                <Button
                  variant={selectedPreset === "custom" ? "default" : "ghost"}
                  className="h-9 w-full justify-center px-2 text-xs sm:h-8 sm:justify-start sm:px-3 sm:text-sm"
                  size="sm"
                  onClick={() => setSelectedPreset("custom")}
                >
                  Custom Range
                </Button>
              </div>
            </div>
          )}
          <div className="p-2 sm:p-3">
            <Calendar
              className="w-full"
              initialFocus
              mode="range"
              resetOnSelect
              defaultMonth={
                normalizedDraftRange?.from ?? normalizedDateRange?.from
              }
              selected={normalizedDraftRange}
              onSelect={handleDateSelect}
              numberOfMonths={numberOfMonths}
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
