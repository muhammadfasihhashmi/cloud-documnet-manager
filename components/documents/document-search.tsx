"use client";

import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";

type DocumentSearchProps = {
  value: string;
  onValueChange: (value: string) => void;
};

export function DocumentSearch({ value, onValueChange }: DocumentSearchProps) {
  return (
    <div className="relative w-full sm:w-72">
      <Search
        size={17}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <Input
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        placeholder="Search documents..."
        aria-label="Search documents"
        title="Search documents"
        className="h-10 border-slate-200 bg-white py-2.5 pl-9 text-sm placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-blue-100"
      />
    </div>
  );
}
