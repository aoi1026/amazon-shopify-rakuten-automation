import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { AgentDefinition } from "@/lib/types";
import { AgentIcon } from "@/components/ui/agent-icon";
import { accent } from "@/components/ui/accents";
import { cn } from "@/lib/utils";

export function AgentCard({ agent }: { agent: AgentDefinition }) {
  const ac = accent(agent.accent);
  return (
    <Link
      href={`/agents/${agent.id}`}
      className="group card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-start gap-3">
        <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white shadow", ac.gradient)}>
          <AgentIcon name={agent.icon} className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <div className="font-semibold text-slate-900">{agent.name}</div>
          <div className="text-xs text-slate-500 mt-0.5">{agent.tagline}</div>
        </div>
      </div>
      <p className="mt-3 text-sm text-slate-600 line-clamp-2">{agent.description}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {agent.capabilities.slice(0, 3).map((c) => (
          <span key={c} className={cn("rounded-md px-2 py-0.5 text-[11px] font-medium", ac.bgSoft, ac.text)}>
            {c}
          </span>
        ))}
      </div>
      <div className={cn("mt-4 flex items-center gap-1 text-sm font-medium", ac.text)}>
        起動する
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}
