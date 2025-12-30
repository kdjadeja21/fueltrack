# Calendar Component

A modern, accessible, and future-proof Calendar component built from scratch using `react-day-picker` v9.

## Features

- ✅ **Fully Accessible**: Built with ARIA attributes and keyboard navigation
- ✅ **Multiple Selection Modes**: Single, multiple, and range selection
- ✅ **Dark Mode Support**: Seamless dark mode via CSS variables
- ✅ **Responsive Design**: Touch-friendly and mobile-optimized
- ✅ **Highly Customizable**: All DayPicker props are supported
- ✅ **TypeScript First**: Fully typed with TypeScript
- ✅ **Modern UI**: Uses Lucide React icons and Tailwind CSS

## Installation

The Calendar component requires the following dependencies:

```bash
npm install react-day-picker date-fns lucide-react
```

## Basic Usage

### Single Date Selection

```tsx
import { Calendar } from "@/components/ui/calendar"
import { useState } from "react"

function MyComponent() {
  const [date, setDate] = useState<Date | undefined>(new Date())

  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
    />
  )
}
```

### Multiple Dates Selection

```tsx
import { Calendar } from "@/components/ui/calendar"
import { useState } from "react"

function MyComponent() {
  const [dates, setDates] = useState<Date[] | undefined>([])

  return (
    <Calendar
      mode="multiple"
      selected={dates}
      onSelect={setDates}
    />
  )
}
```

### Date Range Selection

```tsx
import { Calendar } from "@/components/ui/calendar"
import { DateRange } from "react-day-picker"
import { useState } from "react"

function MyComponent() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>()

  return (
    <Calendar
      mode="range"
      selected={dateRange}
      onSelect={setDateRange}
      numberOfMonths={2}
    />
  )
}
```

## Advanced Usage

### Disable Specific Dates

```tsx
<Calendar
  mode="single"
  selected={date}
  onSelect={setDate}
  disabled={[
    { dayOfWeek: [0, 6] }, // Disable weekends
    { before: new Date() }, // Disable past dates
    new Date(2024, 11, 25), // Disable specific date
  ]}
/>
```

### Multiple Months

```tsx
<Calendar
  mode="range"
  selected={dateRange}
  onSelect={setDateRange}
  numberOfMonths={2}
/>
```

### With Footer

```tsx
<Calendar
  mode="single"
  selected={date}
  onSelect={setDate}
  footer={
    <div className="text-sm text-center mt-3">
      {date ? `Selected: ${format(date, "PPP")}` : "Pick a date"}
    </div>
  }
/>
```

### Custom Styling

```tsx
<Calendar
  mode="single"
  selected={date}
  onSelect={setDate}
  className="rounded-md border shadow-md"
  classNames={{
    day_selected: "bg-blue-500 text-white",
    day_today: "bg-blue-100",
  }}
/>
```

### With Min/Max Dates

```tsx
<Calendar
  mode="single"
  selected={date}
  onSelect={setDate}
  disabled={{ before: new Date(2024, 0, 1), after: new Date(2024, 11, 31) }}
/>
```

### With Initial Focus

```tsx
<Calendar
  mode="single"
  selected={date}
  onSelect={setDate}
  initialFocus
/>
```

## Props

The Calendar component accepts all props from `react-day-picker`'s `DayPickerProps`. Here are the most commonly used ones:

| Prop | Type | Description |
|------|------|-------------|
| `mode` | `"single" \| "multiple" \| "range"` | Selection mode |
| `selected` | `Date \| Date[] \| DateRange` | Selected date(s) |
| `onSelect` | `(date) => void` | Callback when date is selected |
| `disabled` | `Matcher \| Matcher[]` | Dates to disable |
| `numberOfMonths` | `number` | Number of months to display |
| `showOutsideDays` | `boolean` | Show days outside current month (default: `true`) |
| `initialFocus` | `boolean` | Auto-focus calendar on mount |
| `footer` | `ReactNode` | Custom footer content |
| `className` | `string` | Additional CSS classes |
| `classNames` | `ClassNames` | Custom class names for elements |

For a complete list of props, see the [react-day-picker documentation](https://daypicker.dev/).

## Keyboard Navigation

The Calendar component supports full keyboard navigation:

- **Arrow Keys**: Navigate between days
- **Enter/Space**: Select the focused day
- **Page Up/Down**: Navigate between months
- **Shift + Page Up/Down**: Navigate between years
- **Home/End**: Go to start/end of week
- **Tab**: Navigate between interactive elements

## Accessibility

The Calendar component is built with accessibility in mind:

- ✅ WCAG 2.1 AA compliant
- ✅ Full keyboard navigation
- ✅ Screen reader support with ARIA labels
- ✅ Focus management
- ✅ High contrast mode support

## Styling

The Calendar component uses CSS variables for theming. You can customize the appearance by modifying the CSS variables in your `globals.css`:

```css
:root {
  --rdp-cell-size: 2.5rem;
  --rdp-accent-color: hsl(var(--primary));
  --rdp-background-color: hsl(var(--primary) / 0.1);
}
```

The component also uses Tailwind CSS classes that respect your design system's color palette through CSS variables:

- `--primary`: Primary color for selected dates
- `--accent`: Accent color for hover states
- `--muted-foreground`: Color for disabled/outside dates
- `--border`: Border color

## Integration with Forms

### With React Hook Form

```tsx
import { Calendar } from "@/components/ui/calendar"
import { useForm, Controller } from "react-hook-form"

function MyForm() {
  const { control } = useForm()

  return (
    <Controller
      name="date"
      control={control}
      render={({ field }) => (
        <Calendar
          mode="single"
          selected={field.value}
          onSelect={field.onChange}
        />
      )}
    />
  )
}
```

### With Popover (DatePicker)

The Calendar component is designed to work seamlessly with the DatePicker component:

```tsx
import { DatePicker } from "@/components/ui/date-picker"

function MyComponent() {
  const [date, setDate] = useState<Date>()

  return (
    <DatePicker
      date={date}
      onDateChange={setDate}
    />
  )
}
```

## Browser Support

The Calendar component supports all modern browsers:

- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Performance

The Calendar component is optimized for performance:

- Minimal re-renders using React best practices
- Efficient date calculations using date-fns
- No unnecessary DOM updates
- Lazy loading of month data

## Testing

Visit `/calendar-test` in your application to see all features in action.

## Migration from v8

If you're migrating from react-day-picker v8, note these changes:

- `IconLeft` and `IconRight` are replaced with a single `Chevron` component
- Some class names have changed (e.g., `rdp-day_selected` instead of `rdp-selected`)
- The `components` prop now uses the new CustomComponents API

## Contributing

This component is built to be future-proof and maintainable. When making changes:

1. Ensure TypeScript types are properly maintained
2. Test all selection modes (single, multiple, range)
3. Verify accessibility with screen readers
4. Test keyboard navigation
5. Check dark mode compatibility

## License

This component is part of your application and follows your project's license.

