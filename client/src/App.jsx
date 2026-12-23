import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AdminRoute, GuestRoute, ProtectedRoute } from './components/RouteGuards.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import Register from './pages/Register.jsx';

// Downloaded separately, so the app never loads the landing page's animations.
const Home = lazy(() => import('./pages/Home.jsx'));

// Pages for logged-in users are downloaded when first opened, which keeps the
// first visit fast. AppLayout shows a placeholder meanwhile.
const AppLayout = lazy(() => import('./components/layout/AppLayout.jsx'));
const AdminJobForm = lazy(() => import('./pages/AdminJobForm.jsx'));
const AdminJobs = lazy(() => import('./pages/AdminJobs.jsx'));
const Applications = lazy(() => import('./pages/Applications.jsx'));
const AtsChecker = lazy(() => import('./pages/AtsChecker.jsx'));
const AtsCompare = lazy(() => import('./pages/AtsCompare.jsx'));
const AtsReport = lazy(() => import('./pages/AtsReport.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const EditApplication = lazy(() => import('./pages/EditApplication.jsx'));
const JobDetails = lazy(() => import('./pages/JobDetails.jsx'));
const Jobs = lazy(() => import('./pages/Jobs.jsx'));
const NewApplication = lazy(() => import('./pages/NewApplication.jsx'));
const ResumeAnalysis = lazy(() => import('./pages/ResumeAnalysis.jsx'));
const Resumes = lazy(() => import('./pages/Resumes.jsx'));
const Settings = lazy(() => import('./pages/Settings.jsx'));
const SkillGap = lazy(() => import('./pages/SkillGap.jsx'));
const SkillGaps = lazy(() => import('./pages/SkillGaps.jsx'));

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Suspense fallback={<div className="min-h-screen bg-ink-950" />}>
            <Home />
          </Suspense>
        }
      />
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/resumes" element={<Resumes />} />
          <Route path="/resumes/:id/analysis" element={<ResumeAnalysis />} />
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
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
