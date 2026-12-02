import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function AppLayout() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-3.5 py-5 sm:px-6 sm:py-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
