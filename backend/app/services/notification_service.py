from ..utils.db import db
from ..models.notification import SystemNotification

class NotificationService:
    @staticmethod
    def get_recent(limit=10):
        notifications = SystemNotification.query.order_by(SystemNotification.created_at.desc()).limit(limit).all()
        if not notifications:
            # Add sample system notifications
            n1 = SystemNotification(
                title='High Solar Output Detected',
                message='Solar generation crossed 320 kW peak. Smart scheduler transitioned 4 EVs to pure green boost.',
                severity='success',
                category='solar_peak'
            )
            n2 = SystemNotification(
                title='Station Bay 8 Fault Logged',
                message='Overcurrent protection tripped on Bay 8. Technician dispatched for connector inspection.',
                severity='danger',
                category='charger_fault'
            )
            n3 = SystemNotification(
                title='Grid Tariff Low Window Active',
                message='Clean Energy Feed-in active with 0.0 kW grid import. 100% renewable self-consumption.',
                severity='info',
                category='grid_alert'
            )
            db.session.add_all([n1, n2, n3])
            db.session.commit()
            notifications = [n1, n2, n3]
        return [n.to_dict() for n in notifications]

    @staticmethod
    def create_alert(title, message, severity='info', category='general'):
        notif = SystemNotification(
            title=title,
            message=message,
            severity=severity,
            category=category
        )
        db.session.add(notif)
        db.session.commit()
        return notif.to_dict()
