// часть 1

interface BaseNotification {
  id: number;
  title: string;
  createdAt: string;
  isRead: boolean;
}

interface Dismissible {
  dismissible: boolean;
  autoDismissMs?: number;
}

interface InfoNotification extends BaseNotification, Dismissible {
  kind: 'info';
  message: string;
}

interface WarningNotification extends BaseNotification, Dismissible {
  kind: 'warning';
  message: string;
  actionLabel?: string;
}

interface ErrorNotification extends BaseNotification, Dismissible {
  kind: 'error';
  message: string;
  code: number;
  retryable: boolean;
}

interface SuccessNotification extends BaseNotification, Dismissible {
  kind: 'success';
  message: string;
  redirectUrl?: string;
}

type AppNotification =
  | InfoNotification
  | WarningNotification
  | ErrorNotification
  | SuccessNotification;

// часть 2

type PersistentNotification = BaseNotification & {
  persistent: true;
  expiresAt: string;
};

// часть 3

interface CreateNotificationParams {
  kind: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  dismissible: boolean;
}

function createNotification({
  kind,
  title,
  message,
  dismissible,
}: CreateNotificationParams): AppNotification {
  const base: BaseNotification & Dismissible = {
    id: Date.now(),
    title,
    createdAt: new Date().toISOString(),
    isRead: false,
    dismissible,
  };

  switch (kind) {
    case 'info':
      return { ...base, kind: 'info', message };
    case 'warning':
      return { ...base, kind: 'warning', message };
    case 'error':
      return { ...base, kind: 'error', message, code: 0, retryable: false };
    case 'success':
      return { ...base, kind: 'success', message };
  }
}

function markAsRead(notification: AppNotification): AppNotification {
  return { ...notification, isRead: true };
}

function filterByKind(
  notifications: AppNotification[],
  kind: 'info' | 'warning' | 'error' | 'success'
): AppNotification[] {
  return notifications.filter((n) => n.kind === kind);
}

// часть 4

function assertNever(value: never): never {
  throw new Error(`Необработанный вариант: ${JSON.stringify(value)}`);
}

function getNotificationSummary(notification: AppNotification): string {
  switch (notification.kind) {
    case 'info':
      return `[INFO] ${notification.title}: ${notification.message}`;
    case 'warning': {
      const base = `[WARNING] ${notification.title}: ${notification.message}`;
      return notification.actionLabel
        ? `${base} → ${notification.actionLabel}`
        : base;
    }
    case 'error':
      return `[ERROR] ${notification.title}: ${notification.message} (код ${notification.code})`;
    case 'success': {
      const base = `[SUCCESS] ${notification.title}: ${notification.message}`;
      return notification.redirectUrl
        ? `${base} → ${notification.redirectUrl}`
        : base;
    }
    default:
      return assertNever(notification);
  }
}

// Часть 5

function isErrorNotification(
  notification: AppNotification
): notification is ErrorNotification {
  return notification.kind === 'error';
}

function getRetryableErrors(notifications: AppNotification[]): ErrorNotification[] {
  return notifications
    .filter(isErrorNotification)
    .filter((n) => n.retryable === true);
}