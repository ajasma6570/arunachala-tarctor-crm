"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
interface FormTimePickerProps {
  label: string;
  id: string;
  value?: string | null;
  onValueChange: (time: string) => void;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function FormTimePicker({
  label,
  id,
  value,
  onValueChange,
  required = false,
  error,
  disabled = false,
  className,
}: FormTimePickerProps) {
  // Parsing helper to get 12hr components from HH:mm
  const parseTime = (timeStr: string | null | undefined) => {
    if (!timeStr) return { h: "10", m: "00", p: "AM" };
    const [h24, mm] = timeStr.split(":");
    const h24Int = parseInt(h24, 10) || 0;
    const p = h24Int >= 12 ? "PM" : "AM";
    let h12 = h24Int % 12;
    if (h12 === 0) h12 = 12;
    return {
      h: String(h12).padStart(2, "0"),
      m: mm || "00",
      p,
    };
  };

  const [timeState, setTimeState] = useState(() => parseTime(value));
  const { h: localHour, m: localMinute, p: localPeriod } = timeState;

  const [prevValue, setPrevValue] = useState(value);
  if (prevValue !== value) {
    setPrevValue(value);
    setTimeState(parseTime(value));
  }

  const setLocalHour = (h: string) => setTimeState((s) => ({ ...s, h }));
  const setLocalMinute = (m: string) => setTimeState((s) => ({ ...s, m }));
  const setLocalPeriod = (p: string) => setTimeState((s) => ({ ...s, p }));

  const updateParent = (h: string, m: string, p: string) => {
    const hh = parseInt(h, 10);
    const mm = parseInt(m, 10);

    if (!isNaN(hh) && !isNaN(mm)) {
      let h24 = hh % 12;
      if (p === "PM") h24 += 12;
      if (p === "AM" && h24 === 12) h24 = 0;

      const formattedH = String(h24).padStart(2, "0");
      const formattedM = String(mm).padStart(2, "0");
      onValueChange(`${formattedH}:${formattedM}`);
    }
  };

  const handleHourChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 2) val = val.slice(-2);

    if (val === "" || (parseInt(val, 10) >= 0 && parseInt(val, 10) <= 12)) {
      setLocalHour(val);
      if (val !== "" && val !== "0" && val !== "00") {
        updateParent(val, localMinute, localPeriod);
      }
    }
  };

  const handleMinuteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 2) val = val.slice(-2);

    if (val === "" || (parseInt(val, 10) >= 0 && parseInt(val, 10) < 60)) {
      setLocalMinute(val);
      if (val !== "") {
        updateParent(localHour, val, localPeriod);
      }
    }
  };

  const handleBlur = () => {
    const hNum = parseInt(localHour, 10);
    const mNum = parseInt(localMinute, 10);

    const h =
      isNaN(hNum) || hNum === 0 ? "12" : hNum.toString().padStart(2, "0");
    const m = isNaN(mNum) ? "00" : mNum.toString().padStart(2, "0");

    setLocalHour(h);
    setLocalMinute(m);
    updateParent(h, m, localPeriod);
  };

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <Label htmlFor={id} className="px-1 text-sm font-medium">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>

      <div className="flex items-center gap-2">
        <div className="flex items-center bg-background border rounded-md px-2 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 overflow-hidden">
          <input
            type="text"
            className="w-10 bg-transparent p-2 text-center focus:outline-none text-sm font-medium border-none!focus:ring-0"
            placeholder="HH"
            value={localHour}
            disabled={disabled}
            onChange={handleHourChange}
            onBlur={handleBlur}
          />
          <span className="text-muted-foreground font-bold">:</span>
          <input
            type="text"
            className="w-10 bg-transparent border-none p-2 text-center focus:outline-none text-sm font-medium"
            placeholder="MM"
            value={localMinute}
            disabled={disabled}
            onChange={handleMinuteChange}
            onBlur={handleBlur}
          />
        </div>

        <Select
          onValueChange={(p) => {
            setLocalPeriod(p);
            updateParent(localHour, localMinute, p);
          }}
          value={localPeriod}
          disabled={disabled}
        >
          <SelectTrigger className="w-24">
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="AM">AM</SelectItem>
            <SelectItem value="PM">PM</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
