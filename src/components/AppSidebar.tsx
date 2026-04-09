import {
  LayoutDashboard, Search, Utensils, Dumbbell, CalendarCheck, MessageCircle, User, LogOut,
  Stethoscope, ShieldCheck, Users, ClipboardList, UserCheck, Activity
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";

const patientItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Symptom Checker", url: "/symptoms", icon: Search },
  { title: "Appointments", url: "/appointments", icon: CalendarCheck },
  { title: "AI Chatbot", url: "/chatbot", icon: MessageCircle },
  { title: "My Profile", url: "/profile", icon: User },
];

const doctorItems = [
  { title: "Dashboard", url: "/doctor", icon: LayoutDashboard },
  { title: "Appointments", url: "/doctor/appointments", icon: ClipboardList },
  { title: "My Profile", url: "/profile", icon: User },
];

const adminItems = [
  { title: "Dashboard", url: "/admin", icon: ShieldCheck },
  { title: "Doctor Approvals", url: "/admin/approvals", icon: UserCheck },
  { title: "Manage Doctors", url: "/admin/doctors", icon: Users },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const items = user?.role === 'admin' ? adminItems : user?.role === 'doctor' ? doctorItems : patientItems;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>
            {!collapsed && (
              <div className="flex items-center gap-2 px-1">
                <Stethoscope className="h-5 w-5 text-primary" />
                <span className="font-display font-bold text-primary text-base">MediNet</span>
              </div>
            )}
            {collapsed && <Stethoscope className="h-5 w-5 text-primary mx-auto" />}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} end className="hover:bg-sidebar-accent/60" activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium">
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleLogout} className="text-destructive hover:bg-destructive/10">
              <LogOut className="mr-2 h-4 w-4" />
              {!collapsed && <span>Logout</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
