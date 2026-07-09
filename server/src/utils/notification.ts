import { AppDataSource } from "../config/database";
import { Notification, NotificationType } from "../entities/Notification";

export const notify = async (userId: string, title: string, message: string, type: NotificationType) => {
    const repo = AppDataSource.getRepository(Notification)
    const notif = repo.create({
        user: { id: userId },
        title,
        message,
        type
    })

    await repo.save(notif)
}