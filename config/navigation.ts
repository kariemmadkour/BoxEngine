import {
  BarChart3,
  Bell,
  Building2,
  FileText,
  Flag,
  Globe2,
  Hash,
  LayoutDashboard,
  LineChart,
  MessageCircle,
  Network,
  Newspaper,
  Plug,
  Radio,
  Rss,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trophy,
  TrendingUp,
  Users,
  WandSparkles,
  Zap,
  type LucideIcon,
} from "lucide-react";

import type { CategoryId } from "@/config/categories";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  /** Active state uses this category's color instead of the neutral highlight. */
  category?: CategoryId;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview", href: "/", icon: LayoutDashboard },
  { id: "live", label: "Live Intelligence", href: "/live", icon: Radio },
  { id: "breaking", label: "Breaking News", href: "/breaking", icon: Zap },
  { id: "map", label: "World Map", href: "/map", icon: Globe2 },
  { id: "clusters", label: "Story Clusters", href: "/clusters", icon: Network },
  { id: "trending", label: "Trending", href: "/trending", icon: TrendingUp },
  { id: "topics", label: "Topics", href: "/topics", icon: Hash },
  { id: "entities", label: "Entities", href: "/entities", icon: Users },
  { id: "companies", label: "Companies", href: "/companies", icon: Building2 },
  { id: "countries", label: "Countries", href: "/countries", icon: Flag },
  {
    id: "sports",
    label: "Sports",
    href: "/sports",
    icon: Trophy,
    category: "sports",
  },
  {
    id: "markets",
    label: "Markets",
    href: "/markets",
    icon: LineChart,
    category: "markets",
  },
  {
    id: "social",
    label: "Social Signals",
    href: "/social",
    icon: MessageCircle,
  },
  {
    id: "publishers",
    label: "Publishers",
    href: "/publishers",
    icon: Newspaper,
  },
  {
    id: "ai-analysis",
    label: "AI Analysis",
    href: "/ai-analysis",
    icon: Sparkles,
  },
  {
    id: "analytics",
    label: "Analytics",
    href: "/analytics",
    icon: BarChart3,
  },
  { id: "search", label: "Search", href: "/search", icon: Search },
  { id: "reports", label: "Reports", href: "/reports", icon: FileText },
  { id: "alerts", label: "Alerts", href: "/alerts", icon: Bell },
  { id: "sources", label: "Sources", href: "/sources", icon: Rss },
  { id: "connectors", label: "Connectors", href: "/connectors", icon: Plug },
  {
    id: "content-studio",
    label: "Content Studio",
    href: "/content-studio",
    icon: WandSparkles,
  },
  {
    id: "admin",
    label: "Administration",
    href: "/admin",
    icon: ShieldCheck,
  },
  { id: "settings", label: "Settings", href: "/settings", icon: Settings },
];
