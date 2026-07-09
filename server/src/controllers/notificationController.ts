import { AppDataSource } from "../config/database";
import { Notification } from "../entities/Notification";
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";

const notifRepo = () => AppDataSource.getRepository(Notification)

// get notification of logged in user
export const getMyNotifications = async (req: AuthRequest, res: Response) => {
    try {
        const { isRead, page = "1", limit = "20" } = req.query
        const pageNum = Math.max(1, parseInt(page as string))
        const limitNum = Math.min(50, parseInt(limit as string))
        const skip = (pageNum - 1) * limitNum

        const qb = notifRepo()
            .createQueryBuilder("n")
            .where("n.user.id = :id", { id: req.user?.id })
            .orderBy("n.createdAt", "DESC")
            .skip(skip)
            .take(limitNum)

        if (isRead !== undefined) {
            qb.andWhere("n.isRead = :isRead", {
                isRead: isRead === "true"
            })
        }

        const [notifications, total] = await qb.getManyAndCount()

        const unreadCount = await notifRepo().count({ where: { user: { id: req.user?.id }, isRead: false } })

        return res.status(200).json({
            notifications,
            unreadCount,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum),
            },
        })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

//mark a single notification as read
export const markOneRead = async (req: AuthRequest, res: Response) => {
    try {
        const notif = await notifRepo().findOne({ where: { id: req.params.id as string, user: { id: req.user?.id } } })
        if (!notif) return res.status(404).json({ message: "Notification not found" })
        notif.isRead = true
        await notifRepo().save(notif)
        return res.status(200).json({ message: "Marked as read" })
    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

//mark all notification as read
export const markAllRead = async (req: AuthRequest, res: Response) => {
    try {
        await notifRepo()
            .createQueryBuilder()
            .update(Notification)
            .set({ isRead: true })
            .where("userId = :id", { id: req.user?.id })
            .andWhere("isRead = false")
            .execute()

        return res.status(200).json({ message: "All notifications marked as read" })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

//delete a single notification
export const deleteNotification = async (req: AuthRequest, res: Response) => {
    try {
        const notif = await notifRepo().findOne({ where: { id: req.params.id as string, user: { id: req.user?.id } } })
        if (!notif) return res.status(404).json({ message: "Notification not found" })
        await notifRepo().remove(notif)
        return res.status(200).json({ message: "Notification deleted" })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}

//delete all read notification
export const clearAllRead = async (req: AuthRequest, res: Response) => {
    try {
        await notifRepo()
            .createQueryBuilder()
            .delete()
            .from(Notification)
            .where("userId = :id", { id: req.user?.id })
            .andWhere("isRead = true")
            .execute()

        return res.status(200).json({ message: "All read notifications cleared" })

    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err })
    }
}