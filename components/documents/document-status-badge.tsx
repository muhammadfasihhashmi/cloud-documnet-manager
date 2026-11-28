import { Circle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { DocumentStatus } from "@/types/document";

export function DocumentStatusBadge({ status }: { status: DocumentStatus }) {
  return (
    <Badge className="gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100">
      <Circle size={13} />
      {status}
    </Badge>
  );
}
