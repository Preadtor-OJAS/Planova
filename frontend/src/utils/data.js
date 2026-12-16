import {
  BarChart3,
  CheckSquare,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  PlusSquare,
  Sparkles,
  Users,
} from "lucide-react"

export const SIDE_MENU_DATA = [
  {
    id: 1,
    label: "Dashboard",
    icon: LayoutDashboard,
    path: "/admin/dashboard",
  },
  {
    id: 2,
    label: "Overview",
    icon: BarChart3,
    path: "/admin/overview",
  },
  {
    id: 3,
    label: "Manage Tasks",
    icon: KanbanSquare,
    path: "/admin/tasks",
  },
  {
    id: 4,
    label: "Create Task",
    icon: PlusSquare,
    path: "/admin/create-task",
  },
  {
    id: 5,
    label: "Team Members",
    icon: Users,
    path: "/admin/users",
  },
  {
    id: 6,
    label: "AI Task Guide",
    icon: Sparkles,
    path: "/admin/ai-help",
  },
  {
    id: 7,
    label: "Logout",
    icon: LogOut,
    path: "logout",
  },
]

export const USER_SIDE_MENU_DATA = [
  {
    id: 1,
    label: "Dashboard",
    icon: LayoutDashboard,
    path: "/user/dashboard",
  },
  {
    id: 2,
    label: "My Tasks",
    icon: CheckSquare,
    path: "/user/tasks",
  },
  {
    id: 3,
    label: "AI Task Guide",
    icon: Sparkles,
    path: "/user/ai-help",
  },
  {
    id: 4,
    label: "Logout",
    icon: LogOut,
    path: "logout",
  },
]

export const PRIORITY_DATA = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
]

export const STATUS_DATA = [
  { label: "Pending", value: "Pending" },
  { label: "In Progress", value: "In Progress" },
  { label: "Completed", value: "Completed" },
]
