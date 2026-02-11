from __future__ import annotations

from typing import Any

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from backend.app.models import Notification


class NotificationService:
    """Serviço para leitura e marcação de notificações."""

    @staticmethod
    def get_unread_notifications(db: Session, limit: int = 50) -> list[dict[str, Any]]:
        stmt = (
            select(Notification)
            .where(Notification.is_lida.is_(False))
            .order_by(Notification.created_at.desc())
            .limit(limit)
        )

        notifications = db.execute(stmt).scalars().all()
        return [
            {
                "id": notification.id,
                "patient_id": notification.patient_id,
                "ficha_id": notification.ficha_id,
                "mensagem": notification.mensagem,
                "is_lida": notification.is_lida,
                "created_at": notification.created_at,
                "updated_at": notification.updated_at,
            }
            for notification in notifications
        ]

    @staticmethod
    def mark_as_read(db: Session, notification_id: int) -> bool:
        stmt = (
            update(Notification)
            .where(Notification.id == notification_id)
            .values(is_lida=True)
        )
        result = db.execute(stmt)
        db.commit()
        return result.rowcount > 0
