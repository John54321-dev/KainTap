
import {
  LayoutDashboard,
  Utensils,
  Gift,
  Megaphone,
  LogOut,
  ShieldCheck,
} from 'lucide-react';

interface AdminDashboardProps {
  adminEmail: string;
  onLogout: () => void;
}

export default function AdminDashboard({
  adminEmail,
  onLogout,
}: AdminDashboardProps) {
  return (
    <div className="min-h-screen bg-[#F0E8DC] p-4 sm:p-6">

      <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#F9F5EF] shadow-xl">

        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8DED2] p-5 sm:p-7">

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#2D2A26] text-white">
              <ShieldCheck size={25} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-[#2D2A26]">
                KainTap Admin
              </h1>

              <p className="text-xs text-[#81766B]">
                Content Management
              </p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="flex items-center gap-2 rounded-xl bg-[#C73E1D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#AD3519]"
          >
            <LogOut size={17} />
            Logout
          </button>

        </header>

        <main className="p-5 sm:p-8">

          <div className="mb-8">
            <p className="text-sm text-[#81766B]">
              Administrator account
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#2D2A26]">
              Welcome, Administrator!
            </h2>

            <p className="mt-2 text-sm text-[#81766B]">
              {adminEmail}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            <AdminCard
              icon={<LayoutDashboard size={25} />}
              title="Dashboard Content"
              description="Manage welcome messages and dashboard information."
            />

            <AdminCard
              icon={<Utensils size={25} />}
              title="Menu Management"
              description="Manage food items, prices, categories and images."
            />

            <AdminCard
              icon={<Gift size={25} />}
              title="Rewards Management"
              description="Manage rewards and available redemption items."
            />

            <AdminCard
              icon={<Megaphone size={25} />}
              title="Announcements"
              description="Manage announcements displayed to students."
            />

          </div>

          <div className="mt-8 rounded-2xl border border-[#E7DCCE] bg-white p-6">
            <h3 className="font-bold text-[#2D2A26]">
              Content Management
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-[#81766B]">
              Your administrator account is authenticated.
              The next step is connecting these management sections
              to your Supabase database.
            </p>
          </div>

        </main>

      </div>
    </div>
  );
}

interface AdminCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function AdminCard({
  icon,
  title,
  description,
}: AdminCardProps) {
  return (
    <div className="rounded-2xl border border-[#E7DCCE] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">

      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5E9DE] text-[#C73E1D]">
        {icon}
      </div>

      <h3 className="font-bold text-[#2D2A26]">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-relaxed text-[#81766B]">
        {description}
      </p>

    </div>
  );
}
