export interface User {
    id: string
    name: string
    email: string
    role: "PATIENT" | "DOCTOR" | "ADMIN"
    phone?: string
    profileImage?: string
    isActive: boolean
    isVerified: boolean
    createdAt: string
}

export interface Department {
    id: string
    name: string
    description?: string
    isActive: boolean
}

export interface Doctor {
    id: string
    specialization: string
    qualification: string
    experienceYears: number
    consultationFee: number
    bio?: string
    profilePhoto?: string
    approvalStatus: "PENDING" | "APPROVED" | "BLOCKED"
    averageRating?: number
    totalReviews?: number
    user: User
    department: Department
}

export interface Appointment {
    id: string
    appointmentDate: string
    timeSlot: string
    reason?: string
    status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW"
    paymentStatus: "PENDING" | "SUCCESS" | "REFUNDED"
    paymentAmount: number
    doctor: Doctor
    department: Department
    createdAt: string
}

export interface Notification {
    id: string
    title: string
    message: string
    type: string
    isRead: boolean
    createdAt: string
}