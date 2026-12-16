import { BadgeColor, PAYMENT_MAP, PaymentStatus, RegistrationStatus, STATUS_MAP } from '@/lib/psb-config';

export function StatusBadge({
  status,
  className = ''
}: {
  status: RegistrationStatus;
  className?: string;
}) {
  const info = STATUS_MAP[status] || { label: status, color: 'slate' as BadgeColor };
  return <span className={`badge badge-${info.color} ${className}`}>{info.label}</span>;
}

export function PaymentBadge({
  status,
  className = ''
}: {
  status: PaymentStatus;
  className?: string;
}) {
  const info = PAYMENT_MAP[status] || { label: status, color: 'slate' as BadgeColor };
  return <span className={`badge badge-${info.color} ${className}`}>{info.label}</span>;
}
