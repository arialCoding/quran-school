import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { mockAlerts } from '../../data/mockData';
import Header from './Header';
import Sidebar from './Sidebar';

export default function MainLayout({ supervisor, role, onLogout }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [alerts, setAlerts] = useState(mockAlerts);

  const handleMarkAlertRead = (id) => {
    setAlerts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item))
    );
  };

  const handleMarkAllAlertsRead = () => {
    setAlerts((prev) => prev.map((item) => ({ ...item, unread: false })));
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
