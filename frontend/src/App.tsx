import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Login } from '@/pages/Login';
import { Dashboard } from '@/pages/Dashboard';
import Users from '@/pages/Users';
import Organizations from '@/pages/Organizations';
import OrganizationAgents from '@/pages/OrganizationAgents';
import BaseData from '@/pages/BaseData';
import CRMLeads from '@/pages/CRMLeads';
import CRMLeadDetail from '@/pages/CRMLeadDetail';
import CRMWorktable from '@/pages/CRMWorktable';
import CRMDemoMeetings from '@/pages/CRMDemoMeetings';
import Reports from '@/pages/Reports';
import { useAuth } from '@/contexts/AuthContext';

export function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {!isAuthenticated ? (
        <>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </>
      ) : (
        <>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="users" element={<Users />} />
            <Route path="organizations" element={<Organizations />} />
            <Route path="organization-agents" element={<OrganizationAgents />} />
            <Route path="base-data" element={<BaseData />} />
            <Route path="crm-leads" element={<CRMLeads />} />
            <Route path="crm-leads/:id" element={<CRMLeadDetail />} />
            <Route path="crm-worktable" element={<CRMWorktable />} />
            <Route path="crm-demo-meetings" element={<CRMDemoMeetings />} />
            <Route path="reports" element={<Reports />} />
          </Route>
          <Route path="/login" element={<Navigate to="/dashboard" replace />} />
        </>
      )}
    </Routes>
  );
}

export default App;
