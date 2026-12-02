import {
  Activity,
  BarChart3,
  Bot,
  Building2,
  CheckCircle2,
  CreditCard,
  FileText,
  Gauge,
  History,
  LayoutDashboard,
  Plug,
  ScrollText,
  Settings,
  Sparkles,
  Stethoscope,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export interface NavSection {
  label?: string;
  items: NavItem[];
}

export type PanelKey = "admin" | "app";

export const clientNavigation: NavSection[] = [
  {
    items: [
      { title: "Visão geral", href: "/app", icon: LayoutDashboard },
      { title: "Assistente IA", href: "/app/assistant", icon: Sparkles },
      { title: "Diagnóstico", href: "/app/diagnostics", icon: Stethoscope },
    ],
  },
  {
    label: "Operação",
    items: [
      { title: "Automações", href: "/app/automations", icon: Workflow },
      { title: "Aprovações", href: "/app/approvals", icon: CheckCircle2 },
      { title: "Integrações", href: "/app/integrations", icon: Plug },
    ],
  },
  {
    label: "Acompanhamento",
    items: [
      { title: "Relatórios", href: "/app/reports", icon: BarChart3 },
      { title: "Histórico", href: "/app/history", icon: History },
      { title: "Configurações", href: "/app/settings", icon: Settings },
    ],
  },
];

export const adminNavigation: NavSection[] = [
  {
    items: [{ title: "Visão geral", href: "/admin", icon: LayoutDashboard }],
  },
  {
    label: "Clientes",
    items: [
      { title: "Empresas", href: "/admin/companies", icon: Building2 },
      { title: "Usuários", href: "/admin/users", icon: Users },
      { title: "Assinaturas", href: "/admin/subscriptions", icon: CreditCard },
    ],
  },
  {
    label: "Plataforma",
    items: [
      { title: "Agentes", href: "/admin/agents", icon: Bot },
      { title: "Automações", href: "/admin/automations", icon: Workflow },
      { title: "Integrações", href: "/admin/integrations", icon: Plug },
    ],
  },
  {
    label: "Monitoramento",
    items: [
      { title: "Consumo", href: "/admin/usage", icon: Gauge },
      { title: "Logs", href: "/admin/logs", icon: ScrollText },
      { title: "Configurações", href: "/admin/settings", icon: Settings },
    ],
  },
];

export const panelMeta: Record<PanelKey, { label: string; description: string; home: string; icon: LucideIcon }> = {
  app: { label: "Painel da empresa", description: "Ambiente do cliente", home: "/app", icon: Activity },
  admin: { label: "Administração", description: "Proprietário da plataforma", home: "/admin", icon: FileText },
};
