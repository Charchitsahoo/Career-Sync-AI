import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import { AdminRoute, GuestRoute, ProtectedRoute } from './components/RouteGuards.jsx';
import AdminJobForm from './pages/AdminJobForm.jsx';
import AdminJobs from './pages/AdminJobs.jsx';
import Applications from './pages/Applications.jsx';
import AtsChecker from './pages/AtsChecker.jsx';
import AtsCompare from './pages/AtsCompare.jsx';
import AtsReport from './pages/AtsReport.jsx';
import Dashboard from './pages/Dashboard.jsx';
import EditApplication from './pages/EditApplication.jsx';
import Home from './pages/Home.jsx';
import JobDetails from './pages/JobDetails.jsx';
import Jobs from './pages/Jobs.jsx';
import Login from './pages/Login.jsx';
import NewApplication from './pages/NewApplication.jsx';
import NotFound from './pages/NotFound.jsx';
import Register from './pages/Register.jsx';
import Resumes from './pages/Resumes.jsx';
import Settings from './pages/Settings.jsx';
import SkillGap from './pages/SkillGap.jsx';
import SkillGaps from './pages/SkillGaps.jsx';

// Loaded on demand because the chart library is large.
const ResumeAnalysis = lazy(() => import('./pages/ResumeAnalysis.jsx'));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/resumes" element={<Resumes />} />
          <Route path="/ats" element={<AtsChecker />} />
          <Route path="/ats/compare" element={<AtsCompare />} />
          <Route path="/ats/:id" element={<AtsReport />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/skill-gaps" element={<SkillGaps />} />
          <Route path="/skill-gaps/:id" element={<SkillGap />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/applications/new" element={<NewApplication />} />
          <Route path="/applications/:id" element={<EditApplication />} />
          <Route path="/settings" element={<Settings />} />
          <Route element={<AdminRoute />}>
            <Route path="/admin/jobs" element={<AdminJobs />} />
            <Route path="/admin/jobs/new" element={<AdminJobForm />} />
            <Route path="/admin/jobs/:id" element={<AdminJobForm />} />
          </Route>
          <Route
            path="/resumes/:id/analysis"
            element={
              <Suspense fallback={<p className="p-6 text-slate-600">Loading</p>}>
                <ResumeAnalysis />
              </Suspense>
            }
          />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
