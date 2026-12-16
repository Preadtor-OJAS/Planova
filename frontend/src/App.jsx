import React from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { useSelector } from "react-redux"
import { Toaster } from "react-hot-toast"
import { ThemeProvider, useTheme } from "./context/ThemeContext"
import Login from "./pages/auth/Login"
import SignUp from "./pages/auth/SignUp"
import Dashboard from "./pages/admin/Dashboard"
import ManageTasks from "./pages/admin/ManageTasks"
import ManageUsers from "./pages/admin/ManageUsers"
import CreateTask from "./pages/admin/CreateTask"
import Overview from "./pages/admin/Overview"
import PrivateRoute from "./routes/PrivateRoute"
import UserDashboard from "./pages/user/UserDashboard"
import TaskDetails from "./pages/user/TaskDetails"
import MyTasks from "./pages/user/MyTasks"
import AIHelp from "./pages/user/AIHelp"
import PaymentSuccess from "./pages/PaymentSuccess"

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
