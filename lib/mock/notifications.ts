export interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
  status: "success" | "warning" | "danger";
}

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    title: "Breaking story detected",
    description: "England reach World Cup semi-final — trend score 88.",
    time: "2m ago",
    status: "success",
  },
  {
    id: "n2",
    title: "Connector quota warning",
    description: "NewsAPI.org at 82% of daily quota.",
    time: "24m ago",
    status: "warning",
  },
  {
    id: "n3",
    title: "Source fetch failed",
    description: "Middle East Eye RSS returned a connection reset.",
    time: "1h ago",
    status: "danger",
  },
];
