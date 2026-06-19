import {
  TrendingUp,
  Package,
  Users,
  Megaphone,
  Search,
  MessageCircle,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  TrendingUp,
  Package,
  Users,
  Megaphone,
  Search,
  MessageCircle,
};

export function AgentIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? TrendingUp;
  return <Icon className={className} />;
}
