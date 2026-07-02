"use client";
// Avatar imports removed

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function Header() {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };
  return (
    <header className="h-16 border-b border-border bg-card/90 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-10">
      <form onSubmit={handleSearch} className="flex items-center max-w-md w-full relative group">
        <Search className="w-4 h-4 absolute left-3 text-muted-foreground group-focus-within:text-primary transition-colors" />
        <Input 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, tasks, teams..." 
            className="pl-9 bg-background/50 border-border/50 focus-visible:ring-primary/20 h-9 transition-all"
        />
      </form>
      {/* Profile and notifications removed as per user request */}
    </header>
  );
}
