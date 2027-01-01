import { useState, type ReactNode } from "react"
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom"

import { LoginPage } from "@/(auth)/Login"
import { RegisterPage } from "@/(auth)/Register"
import { ProfilePage } from "@/components/common/ProfilePage"
import { SettingsPage } from "@/components/common/SettingsPage"
import { EmployeeAttendance } from "@/components/employee/EmployeeAttendance"
import { EmployeeDashboard } from "@/components/employee/EmployeeDashboard"
import { EmployeeLeave } from "@/components/employee/EmployeeLeave"
import { EmployeeSalary } from "@/components/employee/EmployeeSalary"
import { Layout } from "@/components/layout/Layout"
import { AttendanceTable } from "@/components/org-admin/AttendanceTable"
import { EmployeesTable } from "@/components/org-admin/EmployeesTable"
import { LeadsTable } from "@/components/org-admin/LeadsTable"
import { LeaveTable } from "@/components/org-admin/LeaveTable"
import { OrgAdminDashboard } from "@/components/org-admin/OrgAdminDashboard"
import { PayrollTable } from "@/components/org-admin/PayrollTable"
import { OrganizationsTable } from "@/components/super-admin/OrganizationsTable"
import { PlatformUsers } from "@/components/super-admin/PlatformUsers"
import { RolePermissionMatrix } from "@/components/super-admin/RolePermissionMatrix"
import { SuperAdminDashboard } from "@/components/super-admin/SuperAdminDashboard"

const superAdminTitles: Record<string, string> = {
  overview: "Platform Overview",
  organizations: "Organizations",
  users: "Platform Users",
  activity: "Organization Activity",
  billing: "Plans & Billing",
  settings: "Platform Settings",
}

const orgAdminTitles: Record<string, string> = {
  dashboard: "Dashboard",
  leads: "Leads",
  contacts: "Contacts",
  companies: "Companies",
  deals: "Deals",
  tasks: "Tasks",
  activities: "Activities",
  employees: "Employees",
  attendance: "Attendance",
  leave: "Leave",
  payroll: "Payroll",
  hire: "Hire",
}

function SuperAdminHome() {
  const [activePage, setActivePage] = useState("overview")
  const title = superAdminTitles[activePage] ?? "Platform Overview"

  return (
    <Layout
      title={title}
      activePage={activePage}
      onNavigate={setActivePage}
      role="SUPER_ADMIN"
    >
      {activePage === "overview" ? (
        <SuperAdminDashboard />
      ) : activePage === "organizations" ? (
        <OrganizationsTable />
      ) : activePage === "users" ? (
        <PlatformUsers />
      ) : activePage === "settings" ? (
        <RolePermissionMatrix />
      ) : (
        <div className="bg-surface border-border rounded-xl border p-6 shadow-xs">
          <h2 className="text-text-primary text-lg font-semibold">{title}</h2>
          <p className="text-text-secondary mt-1 text-sm">
            This section is ready to connect to your backend API.
          </p>
        </div>
      )}
    </Layout>
  )
}

function OrgAdminHome() {
  const [activePage, setActivePage] = useState("dashboard")
  const title = orgAdminTitles[activePage] ?? "Dashboard"

  return (
    <Layout
      title={title}
      activePage={activePage}
      onNavigate={setActivePage}
      role="ORG_ADMIN"
    >
      {activePage === "dashboard" ? (
        <OrgAdminDashboard />
      ) : activePage === "leads" ? (
        <LeadsTable />
      ) : activePage === "employees" ? (
        <EmployeesTable />
      ) : activePage === "attendance" ? (
        <AttendanceTable />
      ) : activePage === "leave" ? (
        <LeaveTable />
      ) : activePage === "payroll" ? (
        <PayrollTable />
      ) : (
        <div className="bg-surface border-border rounded-xl border p-6 shadow-xs">
          <h2 className="text-text-primary text-lg font-semibold">{title}</h2>
          <p className="text-text-secondary mt-1 text-sm">
            This section is ready to connect to your backend API.
          </p>
        </div>
      )}
    </Layout>
  )
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const token = localStorage.getItem("token")
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return children
}

function EmployeeHome() {
  const [activePage, setActivePage] = useState("employee-dashboard")
  const title =
    activePage === "my-leads"
      ? "My Leads"
      : activePage === "my-attendance"
        ? "Attendance"
        : activePage === "my-leave"
          ? "Leave"
          : activePage === "my-salary"
            ? "Salary"
            : "My Dashboard"

  return (
    <Layout
      title={title}
      activePage={activePage}
      onNavigate={setActivePage}
      role="EMPLOYEE"
    >
      {activePage === "my-leave" ? (
        <EmployeeLeave />
      ) : activePage === "my-attendance" ? (
        <EmployeeAttendance />
      ) : activePage === "my-salary" ? (
        <EmployeeSalary />
      ) : (
        <EmployeeDashboard />
      )}
    </Layout>
  )
}

function AccountPage({ type }: { type: "profile" | "settings" }) {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem("user") || "{}")
  const role: "SUPER_ADMIN" | "ORG_ADMIN" | "EMPLOYEE" =
    user.role === "SUPER_ADMIN"
      ? "SUPER_ADMIN"
      : user.role === "EMPLOYEE"
        ? "EMPLOYEE"
        : "ORG_ADMIN"
  const title = type === "profile" ? "Profile" : "Settings"

  return (
    <Layout
      title={title}
      activePage={type}
      onNavigate={() =>
        navigate(
          role === "SUPER_ADMIN"
            ? "/super-admin"
            : role === "EMPLOYEE"
              ? "/employee"
              : "/org-admin"
        )
      }
      role={role}
    >
      {type === "profile" ? <ProfilePage /> : <SettingsPage />}
    </Layout>
  )
}

function DashboardHome() {
  const user = JSON.parse(localStorage.getItem("user") || "{}")
  if (user.role === "SUPER_ADMIN") {
    return <SuperAdminHome />
  }
  if (user.role === "EMPLOYEE") {
    return <EmployeeHome />
  }
  return <OrgAdminHome />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/super-admin"
          element={
            <ProtectedRoute>
              <SuperAdminHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/org-admin"
          element={
            <ProtectedRoute>
              <OrgAdminHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employee"
          element={
            <ProtectedRoute>
              <EmployeeHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/permissions"
          element={
            <ProtectedRoute>
              <Layout
                title="Roles & Permissions"
                activePage="settings"
                onNavigate={() => {}}
                role="SUPER_ADMIN"
              >
                <RolePermissionMatrix />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <AccountPage type="profile" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <AccountPage type="settings" />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
