"use client";
import { useState, useMemo } from "react";
import { addDays, subDays, format, isSameDay, startOfDay } from "date-fns";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { TaskList } from "./TaskList";

export function ProjectCalendar({ tasks }: { tasks: any[] }) {
  const [selectedDate, setSelectedDate] = useState<Date>(startOfDay(new Date()));
  
  const weekDays = useMemo(() => {
    // Show 7 days starting from selected date
    return Array.from({ length: 7 }).map((_, i) => addDays(selectedDate, i));
  }, [selectedDate]);

  const handlePrev = () => setSelectedDate(prev => subDays(prev, 7));
  const handleNext = () => setSelectedDate(prev => addDays(prev, 7));

  const selectedTasks = useMemo(() => {
    return tasks.filter(task => {
      if (!task.dueDate) return false;
      return isSameDay(new Date(task.dueDate), selectedDate);
    });
  }, [tasks, selectedDate]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4 bg-card p-4 rounded-2xl border border-border/60 shadow-sm">
        <div className="flex items-center gap-2 w-full lg:w-auto">
          <Button variant="outline" size="icon" onClick={handlePrev} className="h-12 w-12 shrink-0 rounded-xl bg-background/50 hover:bg-muted border-border/50">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          
          <div className="flex flex-1 justify-between gap-2 overflow-x-auto pb-2 sm:pb-0 px-2" style={{ scrollbarWidth: 'none' }}>
            {weekDays.map((day, idx) => {
              const isSelected = isSameDay(day, selectedDate);
              const isToday = isSameDay(day, new Date());
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDate(day)}
                  className={`flex flex-col items-center justify-center min-w-[3.5rem] sm:min-w-[4.5rem] py-2.5 rounded-xl transition-all duration-300 ${
                    isSelected 
                      ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105' 
                      : isToday 
                        ? 'bg-primary/10 text-primary font-semibold hover:bg-primary/20' 
                        : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <span className={`text-[10px] sm:text-xs uppercase tracking-widest mb-1 ${isSelected ? 'opacity-90' : 'opacity-70'}`}>
                    {format(day, "EEE")}
                  </span>
                  <span className="text-lg sm:text-xl font-bold">{format(day, "d")}</span>
                </button>
              );
            })}
          </div>
          
          <Button variant="outline" size="icon" onClick={handleNext} className="h-12 w-12 shrink-0 rounded-xl bg-background/50 hover:bg-muted border-border/50">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
        
        <Popover>
          <PopoverTrigger render={<Button variant="outline" className="h-12 rounded-xl border-border/50 bg-background/50 hover:bg-muted w-full lg:w-auto px-6" />}>
            <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
            Jump to Date
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 border-border/50 shadow-xl rounded-xl" align="end">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && setSelectedDate(startOfDay(date))}
              className="bg-card rounded-xl"
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="bg-card rounded-2xl p-6 border border-border/60 min-h-[400px] shadow-sm">
        <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <CalendarIcon className="w-5 h-5 text-primary" />
            </div>
            <div>
                <h3 className="text-lg font-semibold flex items-center gap-2">
                Tasks for {format(selectedDate, "MMMM d, yyyy")}
                </h3>
                <p className="text-sm text-muted-foreground">
                    {selectedTasks.length} {selectedTasks.length === 1 ? 'task' : 'tasks'} scheduled for this day
                </p>
            </div>
        </div>
        <TaskList tasks={selectedTasks} />
      </div>
    </div>
  );
}
