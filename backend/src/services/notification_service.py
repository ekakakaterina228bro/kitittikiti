class NotificationService:

    async def sendEmail(self, to: str, message: str) -> None:
        # отправляем email (пока просто выводим в консоль)
        print(f"[EMAIL] To: {to}")
        print(f"[EMAIL] Message: {message}")
    
    async def sendPush(self, to: str, message: str) -> None:
        # отправляем push уведомление (пока просто выводим в консоль)
        print(f"[PUSH] To: {to}")
        print(f"[PUSH] Message: {message}")

# создаем экземпляр сервиса
notification_service = NotificationService()
