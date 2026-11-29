import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAppAlerts } from '../../hooks/useAppAlerts';
import Header from './Header';
import Sidebar from './Sidebar';

export default function MainLayout({ supervisor, role, onLogout }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [readAlertIds, setReadAlertIds] = useState(() => new Set());

  const baseAlerts = useAppAlerts();

  const alerts = baseAlerts.map((alert) => ({
    ...alert,
    unread: alert.unread && !readAlertIds.has(alert.id),
  }));

  const handleMarkAlertRead = (id) => {
    setReadAlertIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handleMarkAllAlertsRead = () => {
    setReadAlertIds(new Set(baseAlerts.map((alert) => alert.id)));
  };

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      <Sidebar
        collapsed={sidebarCollapsed}
        role={role}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={onLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          supervisor={supervisor}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onLogout={onLogout}
          alerts={alerts}
          onMarkAlertRead={handleMarkAlertRead}
          onMarkAllAlertsRead={handleMarkAllAlertsRead}
        />

        <main className="flex-1 px-4 pt-3 pb-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1360px]">
            <Outlet
              context={{
                supervisor,
                searchQuery,
                setSearchQuery,
                alerts,
                markAlertRead: handleMarkAlertRead,
                markAllAlertsRead: handleMarkAllAlertsRead,
              }}
            />
          </div>
        </main>
      </div>
    </div>
  );
}