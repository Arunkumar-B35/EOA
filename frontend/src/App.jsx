import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { DashboardLayout } from './layouts/DashboardLayout';

import { LoginPage } from './pages/LoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { EmployeesPage } from './pages/admin/EmployeesPage';
import { AddEmployeePage } from './pages/admin/AddEmployeePage';
import { EmployeeDetailPage } from './pages/admin/EmployeeDetailPage';
import { TasksPage } from './pages/admin/TasksPage';
import { CreateTaskPage } from './pages/admin/CreateTaskPage';
import { TemplatesPage } from './pages/admin/TemplatesPage';
import { ResourcesPage } from './pages/admin/ResourcesPage';
import { AiKnowledgeBasePage } from './pages/admin/AiKnowledgeBasePage';
import { AnalyticsPage } from './pages/admin/AnalyticsPage';

import { EmployeeDashboardPage } from './pages/employee/EmployeeDashboardPage';
import { MyTasksPage } from './pages/employee/MyTasksPage';
import { TaskDetailPage } from './pages/employee/TaskDetailPage';
import { MyResourcesPage } from './pages/employee/MyResourcesPage';
import { AiChatbotPage } from './pages/employee/AiChatbotPage';

import { NotificationsPage } from './pages/shared/NotificationsPage';
import { ProfileSettingsPage } from './pages/shared/ProfileSettingsPage';

function RootRedirect() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={isAdmin ? '/admin/dashboard' : '/employee/dashboard'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                <Route path="/admin/employees" element={<EmployeesPage />} />
                <Route path="/admin/employees/new" element={<AddEmployeePage />} />
                <Route path="/admin/employees/:id" element={<EmployeeDetailPage />} />
                <Route path="/admin/tasks" element={<TasksPage />} />
                <Route path="/admin/tasks/new" element={<CreateTaskPage />} />
                <Route path="/admin/templates" element={<TemplatesPage />} />
                <Route path="/admin/resources" element={<ResourcesPage />} />
                <Route path="/admin/ai-assistant" element={<AiChatbotPage />} />
                <Route path="/admin/ai-knowledge-base" element={<AiKnowledgeBasePage />} />
                <Route path="/admin/analytics" element={<AnalyticsPage />} />
                <Route path="/admin/notifications" element={<NotificationsPage />} />
                <Route path="/admin/settings" element={<ProfileSettingsPage />} />
              </Route>
            </Route>

            {/* Employee Routes */}
            <Route element={<ProtectedRoute allowedRoles={['employee', 'admin']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/employee/dashboard" element={<EmployeeDashboardPage />} />
                <Route path="/employee/tasks" element={<MyTasksPage />} />
                <Route path="/employee/tasks/:id" element={<TaskDetailPage />} />
                <Route path="/employee/resources" element={<MyResourcesPage />} />
                <Route path="/employee/ai-assistant" element={<AiChatbotPage />} />
                <Route path="/employee/notifications" element={<NotificationsPage />} />
                <Route path="/employee/profile" element={<ProfileSettingsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<RootRedirect />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

