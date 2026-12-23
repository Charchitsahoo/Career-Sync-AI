import Skeleton from '../Skeleton.jsx';

export default function DashboardSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading your dashboard
      </p>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-28" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-96 lg:col-span-2" />
        <Skeleton className="h-96" />
      </div>
    </>
  );
}
