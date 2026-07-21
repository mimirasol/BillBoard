import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { DashboardShell, type NavItem } from "../../components/dashboard/Shell";
import { StatusBadge } from "../../components/dashboard/ui";
import {
  GridIcon,
  ListIcon,
  PlusIcon,
  CardIcon,
  ChartIcon,
  UserIcon,
} from "../../components/dashboard/icons";

const nav: NavItem[] = [
  { to: "/advertiser/dashboard", label: "Overview", icon: <GridIcon />, end: true },
  { to: "/advertiser/dashboard/ads", label: "My Advertisements", icon: <ListIcon /> },
  { to: "/advertiser/dashboard/create", label: "Create Advertisement", icon: <PlusIcon /> },
  { to: "/advertiser/dashboard/payments", label: "Payment History", icon: <CardIcon /> },
  { to: "/advertiser/dashboard/analytics", label: "Analytics", icon: <ChartIcon /> },
  { to: "/advertiser/dashboard/profile", label: "Profile", icon: <UserIcon /> },
];

export default function AdvertiserLayout() {
  const { isAuthed, brand, logout } = useAuth();
  const navigate = useNavigate();

  if (!isAuthed) return <Navigate to="/advertiser" replace />;

  return (
    <DashboardShell
      kind="advertiser"
      title="Advertiser"
      subtitle={brand?.businessName}
      nav={nav}
      onLogout={() => {
        logout();
        navigate("/advertiser");
      }}
      footer={
        brand && (
          <div className="rounded-xl border-2 border-ink/10 bg-cloud px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wide text-ink/40">
              Account status
            </div>
            <div className="mt-1">
              <StatusBadge status={brand.verificationStatus} />
            </div>
          </div>
        )
      }
    >
      <Outlet />
    </DashboardShell>
  );
}
