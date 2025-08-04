import * as React from "react";
import { ChevronDownIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

function CalendarBook({ selectedDate, setSelectedDate }) {
  const [open, setOpen] = React.useState(false);

  const handleSelect = (event, selectedDate) => {
    event.preventDefault(); // Prevent page reload
    console.log("CalendarBook Selected:", selectedDate); // Debug log
    if (selectedDate instanceof Date && !isNaN(selectedDate.getTime())) {
      setSelectedDate(selectedDate);
      console.log("CalendarBook Date Set:", selectedDate); // Debug log
    } else {
      setSelectedDate(undefined);
      console.log("CalendarBook Date Cleared"); // Debug log
    }
    setOpen(false);
  };

  console.log("CalendarBook Render Date:", selectedDate); // Debug log

  return (
    <div className="flex flex-col gap-3">
      <Label htmlFor="date-picker" className="px-1">
        Date
      </Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button" // Prevent form submission
            variant="outline"
            id="date-picker"
            className="w-32 justify-between font-normal"
          >
            {selectedDate instanceof Date && !isNaN(selectedDate.getTime())
              ? selectedDate.toLocaleDateString("en-US", {
                  month: "numeric",
                  day: "numeric",
                  year: "numeric",
                })
              : "Select date"}
            <ChevronDownIcon />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) => handleSelect(new Event("select"), date)} // Wrap with event
            captionLayout="dropdown"
            initialFocus
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

export default CalendarBook;
