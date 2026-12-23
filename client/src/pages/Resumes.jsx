import ResumeSection from '../components/ResumeSection.jsx';

export default function Resumes() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Resume analyzer</h1>
      <p className="mt-2 text-slate-600">
        Upload a resume, then open its AI analysis for a score and specific improvements.
      </p>
      <ResumeSection />
    </main>
  );
}
