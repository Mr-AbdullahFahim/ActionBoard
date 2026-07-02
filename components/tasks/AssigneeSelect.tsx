"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export function AssigneeSelect({
  members,
  selectedIds,
  onChange,
}: {
  members: any[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const toggleMember = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((i) => i !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const filteredMembers = members.filter((member) =>
    member.name?.toLowerCase().includes(search.toLowerCase()) ||
    member.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        role="combobox"
        aria-expanded={open}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "w-full justify-between h-auto min-h-11 bg-background/50 border-border/50 focus-visible:ring-primary/20 hover:bg-background/80"
        )}
      >
        <div className="flex flex-wrap gap-1 items-center max-w-[90%]">
          {selectedIds.length === 0 && (
            <span className="text-muted-foreground font-normal">Select assignees...</span>
          )}
          {selectedIds.map((id) => {
            const member = members.find((m) => m.id === id);
            if (!member) return null;
            return (
              <Badge key={id} variant="secondary" className="mr-1 mb-1 font-normal bg-background">
                {member.name || member.email}
              </Badge>
            );
          })}
        </div>
        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </PopoverTrigger>
      <PopoverContent className="w-[300px] sm:w-[400px] p-0" align="start">
        <div className="flex items-center border-b px-3">
          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
          <input
            className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
            placeholder="Search assignees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="max-h-[300px] overflow-y-auto p-1">
          {filteredMembers.length === 0 ? (
            <div className="py-6 text-center text-sm text-muted-foreground">
              No assignees found.
            </div>
          ) : (
            filteredMembers.map((member) => (
              <div
                key={member.id}
                className={cn(
                  "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
                  selectedIds.includes(member.id) ? "bg-primary/5" : ""
                )}
                onClick={() => toggleMember(member.id)}
              >
                <div className="flex items-center gap-2 flex-1 overflow-hidden">
                  <div className={cn(
                    "w-4 h-4 rounded border flex items-center justify-center shrink-0",
                    selectedIds.includes(member.id) ? "bg-primary border-primary text-primary-foreground" : "border-primary/20"
                  )}>
                    {selectedIds.includes(member.id) && <Check className="w-3 h-3" />}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="font-medium truncate">{member.name}</span>
                    <span className="text-xs text-muted-foreground truncate">{member.email}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
