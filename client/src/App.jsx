import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AdminRoute, GuestRoute, ProtectedRoute } from './components/RouteGuards.jsx';
import AdminJobForm from './pages/AdminJobForm.jsx';
import AdminJobs from './pages/AdminJobs.jsx';
import AtsChecker from './pages/AtsChecker.jsx';
import AtsReport from './pages/AtsReport.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Home from './pages/Home.jsx';
import JobDetails from './pages/JobDetails.jsx';
import Jobs from './pages/Jobs.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import Register from './pages/Register.jsx';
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
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/ats" element={<AtsChecker />} />
        <Route path="/ats/:id" element={<AtsReport />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetails />} />
        <Route path="/skill-gaps" element={<SkillGaps />} />
        <Route path="/skill-gaps/:id" element={<SkillGap />} />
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
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
