import { Outlet } from "react-router-dom";
import { DashboardShell, type NavItem } from "../../components/dashboard/Shell";
import {
  GridIcon,
  ListIcon,
  UsersIcon,
  CardIcon,
  CalendarIcon,
  ChartIcon,
  GearIcon,
} from "../../components/dashboard/icons";

const nav: NavItem[] = [
  { to: "/admin", label: "Dashboard", icon: <GridIcon />, end: true },
  { to: "/admin/ads", label: "Advertisements", icon: <ListIcon /> },
  { to: "/admin/advertisers", label: "Advertisers", icon: <UsersIcon /> },
  { to: "/admin/payments", label: "Payments", icon: <CardIcon /> },
  { to: "/admin/scheduling", label: "Scheduling", icon: <CalendarIcon /> },
  { to: "/admin/analytics", label: "Analytics", icon: <ChartIcon /> },
  { to: "/admin/settings", label: "Settings", icon: <GearIcon /> },
];

export default function AdminLayout() {
  return (
    <DashboardShell kind="admin" title="Admin Console" subtitle="Platform control" nav={nav}>
      <Outlet />
    </DashboardShell>
  );
}
