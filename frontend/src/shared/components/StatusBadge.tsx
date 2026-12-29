export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { cls: string; label: string }> = {
    AVAILABLE: { cls: 'badge-green', label: 'متاح' },
    APPROVED: { cls: 'badge-green', label: 'معتمد' },
    CONFIRMED: { cls: 'badge-green', label: 'مؤكد' },
    ACTIVE: { cls: 'badge-green', label: 'نشط' },
    PAID: { cls: 'badge-green', label: 'مدفوع' },
    IN_PLAY: { cls: 'badge-indigo', label: 'قيد اللعب' },
    SUBSCRIPTION: { cls: 'badge-indigo', label: 'اشتراك أسبوعي' },
    RECURRING: { cls: 'badge-indigo', label: 'دوري أسبوعي' },
    PENDING: { cls: 'badge-amber', label: 'قيد الانتظار' },
    LOCKED: { cls: 'badge-amber', label: 'مقفل 5 دقائق' },
    OFFLINE: { cls: 'badge-amber', label: 'حجز أوفلاين' },
    OFFLINE_BOOKED: { cls: 'badge-red', label: 'محجوز أوفلاين' },
    BOOKED: { cls: 'badge-red', label: 'محجوز' },
    CANCELLED: { cls: 'badge-red', label: 'ملغي' },
    REJECTED: { cls: 'badge-red', label: 'مرفوض' },
    REFUNDED: { cls: 'badge-slate', label: 'مسترد 100%' },
    PARTIALLY_REFUNDED: { cls: 'badge-amber', label: 'مسترد جزئياً' },
    COMPLETED: { cls: 'badge-slate', label: 'مكتمل (مؤرشف)' },
    USED: { cls: 'badge-slate', label: 'مستخدمة' },
    MAINTENANCE: { cls: 'badge-slate', label: 'صيانة' },
  };
  const entry = map[status] || { cls: 'badge-slate', label: status };
  return <span className={`badge ${entry.cls}`}>{entry.label}</span>;
}
