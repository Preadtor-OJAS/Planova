import React, { Suspense, lazy } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { useSelector } from "react-redux"
import { Toaster } from "react-hot-toast"
import { ThemeProvider, useTheme } from "./context/ThemeContext"
import PrivateRoute from "./routes/PrivateRoute"
import { BrandLoader } from "./components/ui/BrandLoader"

const Login = lazy(() => import("./pages/auth/Login"))
const SignUp = lazy(() => import("./pages/auth/SignUp"))
const Dashboard = lazy(() => import("./pages/admin/Dashboard"))
const ManageTasks = lazy(() => import("./pages/admin/ManageTasks"))
const ManageUsers = lazy(() => import("./pages/admin/ManageUsers"))
const CreateTask = lazy(() => import("./pages/admin/CreateTask"))
const Overview = lazy(() => import("./pages/admin/Overview"))
const UserDashboard = lazy(() => import("./pages/user/UserDashboard"))
const TaskDetails = lazy(() => import("./pages/user/TaskDetails"))
const MyTasks = lazy(() => import("./pages/user/MyTasks"))
const AIHelp = lazy(() => import("./pages/user/AIHelp"))
const PaymentSuccess = lazy(() => import("./pages/PaymentSuccess"))

const AppToaster = () => {
  const { theme } = useTheme()
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style:
          theme === "dark"
            ? {
                background: "#1e293b",
                color: "#f8fafc",
                border: "1px solid #334155",
                fontSize: "13px",
              }
            : {
                background: "#ffffff",
                color: "#0f172a",
                border: "1px solid #e2e8f0",
                fontSize: "13px",
              },
      }}
    />
  )
}

const App = () => {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Suspense fallback={<BrandLoader fullScreen />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />

            {/* Admin Routes */}
            <Route element={<PrivateRoute allowedRoles={["admin"]} />}>
              <Route path="/admin/dashboard" element={<Dashboard />} />
              <Route path="/admin/overview" element={<Overview />} />
              <Route path="/admin/tasks" element={<ManageTasks />} />
              <Route path="/admin/users" element={<ManageUsers />} />
              <Route path="/admin/create-task" element={<CreateTask />} />
              <Route path="/admin/ai-help" element={<AIHelp />} />
            </Route>

            {/* User Routes */}
            <Route element={<PrivateRoute allowedRoles={["user"]} />}>
              <Route path="/user/dashboard" element={<UserDashboard />} />
              <Route path="/user/tasks" element={<MyTasks />} />
              <Route path="/user/ai-help" element={<AIHelp />} />
              <Route path="/user/task-details/:id" element={<TaskDetails />} />
            </Route>

            {/* Payment Success */}
            <Route path="/payment-success" element={<PaymentSuccess />} />

            {/* Default Route */}
            <Route path="/" element={<Root />} />
          </Routes>
        </Suspense>
      </BrowserRouter>

      <AppToaster />
    </ThemeProvider>
  )
}

export default App

const Root = () => {
  const { currentUser } = useSelector((state) => state.user)

  if (!currentUser) {
    return <Navigate to="/login" replace />
  }

  return currentUser.role === "admin" ? (
    <Navigate to="/admin/dashboard" replace />
  ) : (
    <Navigate to="/user/dashboard" replace />
  )
}
