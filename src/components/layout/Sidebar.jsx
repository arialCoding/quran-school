
import { NavLink } from "react-router-dom";

const links = [
  { to: "/students", label: "الطلاب", end: true },
  { to: "/teachers", label: "الأساتذة" },
];

export default function Sidebar() {
  return (
    <aside className="app-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo" aria-hidden="true">📖</div>
        <div>
          <strong>مدرسة القرآن</strong>
          <small>إدارة مدرسة تحفيظ القرآن</small>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="التنقل الرئيسي">
        <span className="sidebar-section">إدارة المدرسة</span>
        {links.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-verse">
        وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا
        <small>سورة المزمل</small>
      </div>
    </aside>
  );
}
