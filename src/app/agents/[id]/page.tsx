import { notFound } from "next/navigation";
import { getAgent, AGENT_LIST } from "@/lib/agents/definitions";
import { getStores } from "@/lib/mock-data";
import { PageHeader } from "@/components/layout/page-header";
import { AgentWorkspace } from "@/components/agents/agent-workspace";
import { AgentIcon } from "@/components/ui/agent-icon";
import { accent } from "@/components/ui/accents";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return AGENT_LIST.map((a) => ({ id: a.id }));
}

export default async function AgentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const agent = getAgent(id);
  if (!agent) notFound();
  const stores = getStores();
  const ac = accent(agent.accent);

  return (
    <div className="pb-12">
      <PageHeader title={agent.name} subtitle={agent.tagline} />
      <div className="px-6 lg:px-8 pt-6 space-y-6">
        {/* エージェント紹介 */}
        <div className="card p-5">
          <div className="flex items-start gap-4">
            <span className={cn("grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow", ac.gradient)}>
              <AgentIcon name={agent.icon} className="h-7 w-7" />
            </span>
            <div className="min-w-0">
              <p className="text-slate-600 leading-relaxed">{agent.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {agent.capabilities.map((c) => (
                  <span key={c} className={cn("rounded-md px-2.5 py-1 text-xs font-medium", ac.bgSoft, ac.text)}>
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <AgentWorkspace agent={agent} stores={stores} />
      </div>
    </div>
  );
}
