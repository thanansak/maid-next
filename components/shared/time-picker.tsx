"use client";

import * as React from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Clock } from "lucide-react";

interface TimePickerProps {
  value?: string; // Format: "HH:mm"
  onChange?: (value: string) => void;
  className?: string;
  disabled?: boolean;
}

export function TimePicker({ value = "", onChange, className, disabled }: TimePickerProps) {
  const [open, setOpen] = React.useState(false);

  // Generate time options: 00:00, 00:30, 01:00, 01:30 ... 23:30
  const timeOptions = React.useMemo(() => {
    const options: string[] = [];
    for (let h = 0; h < 24; h++) {
      const hourStr = h.toString().padStart(2, "0");
      options.push(`${hourStr}:00`);
      options.push(`${hourStr}:30`);
    }
    return options;
  }, []);

  const handleSelect = (time: string) => {
    if (onChange) {
      onChange(time);
    }
    setOpen(false);
  };

  // Format value for display (e.g., "08:30" -> "8:30") like the image, or keep as "08:30"
  const displayValue = value ? (value.startsWith("0") ? value.substring(1) : value) : "เลือกเวลา";

  return (
    <Popover open={open} onOpenChange={setOpen} modal={true}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            "w-full justify-between font-normal",
            !value && "text-muted-foreground",
            className
          )}
        >
          {displayValue}
          <Clock className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0" align="start">
        <div className="flex flex-col">
          <div className="p-3 border-b bg-muted/50 font-medium text-center text-sm">
            Time Picker
          </div>
          <div className="grid grid-cols-3 p-2 gap-1 max-h-[300px] overflow-y-auto">
            {timeOptions.map((time) => (
              <Button
                key={time}
                variant={value === time ? "default" : "ghost"}
                className={cn(
                  "font-normal",
                  value === time ? "bg-primary text-primary-foreground" : ""
                )}
                onClick={() => handleSelect(time)}
              >
                {time.startsWith("0") ? time.substring(1) : time}
              </Button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
