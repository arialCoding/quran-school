import { useState } from 'react';
import {
  AlertTriangle,
  BarChart2,
  CreditCard,
  UserPlus,
} from 'lucide-react';
import Button from '../common/Button';
import Card from '../common/Card';
import Modal from '../common/Modal';
import { mockAlerts } from '../../data/mockData';

const ALERT_META = {
  danger: {
    icon: AlertTriangle,
    tone: 'bg-danger-soft text-danger',
  },
  warning: {
    icon: CreditCard,
    tone: 'bg-gold-soft text-[#9a6b19]',
  },
  success: {
    icon: UserPlus,
    tone: 'bg-brand-soft text-brand',
  },
  info: {
    icon: BarChart2,
    tone: 'bg-indigo-50 text-indigo-700',
  },
};

function AlertRow({ alert, onRead }) {
  const meta = ALERT_META[alert.type] || ALERT_META.info;
  const Icon = meta.icon;

  return (
    <li>
      <button
        type="button"
        onClick={() => onRead?.(alert.id)}
        className="flex w-full items-start gap-3 rounded-xl p-2 text-right transition-colors hover:bg-[#FAF9F5]"
      >
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.tone}`}
          aria-hidden="true"
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 truncate text-sm font-bold text-ink">
              {alert.unread ? (
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand"
                  aria-hidden="true"
                />
              ) : null}
              <span className="truncate">{alert.title}</span>
            </p>
            {alert.time ? (
              <span className="shrink-0 text-[11px] text-muted">
                {alert.time}
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 text-xs text-muted">{alert.description}</p>
        </div>
      </button>
    </li>
  );
}

export default function AlertsPanel({
  alerts = mockAlerts,
  onMarkAlertRead,
  onMarkAllAlertsRead,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const unreadCount = alerts.filter((item) => item.unread).length;

  return (
    <>
      <Card className="flex h-full flex-col justify-between border-[#EAE6DC]">
        <div>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-ink sm:text-lg">
              تنبيهات وإشعارات
            </h3>
            {unreadCount > 0 ? (
              <span className="tabular-nums rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-brand">
                {unreadCount} غير مقروء
              </span>
            ) : null}
          </div>

          <ul className="space-y-1">
            {alerts.slice(0, 4).map((alert) => (
              <AlertRow
                key={alert.id}
                alert={alert}
                onRead={onMarkAlertRead}
              />
            ))}
          </ul>
        </div>

        <Button
          variant="soft"
          fullWidth
          onClick={() => setModalOpen(true)}
          className="mt-4"
        >
          عرض جميع التنبيهات
        </Button>
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="جميع التنبيهات والإشعارات"
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs text-muted">
            انقر على أي تنبيه لتحديده كمقروء
          </span>
          {unreadCount > 0 && onMarkAllAlertsRead ? (
            <button
              type="button"
              onClick={onMarkAllAlertsRead}
              className="text-xs font-semibold text-brand hover:underline"
            >
              تحديد الكل كمقروء
            </button>
          ) : null}
        </div>
        <ul className="max-h-96 space-y-1.5 overflow-y-auto">
          {alerts.map((alert) => (
            <AlertRow key={alert.id} alert={alert} onRead={onMarkAlertRead} />
          ))}
        </ul>
      </Modal>
    </>
  );
}
