export type TripRole = "OWNER" | "EDITOR" | "MEMBER";

export interface Trip {
  id: string;
  title: string;
  description: string | null;
  destination: string;
  coverImageUrl: string | null;
  startDate: string;
  endDate: string;
  budgetAmount: string | null;
  currency: string;
  isPublic: boolean;
  createdById: string;
  myRole: TripRole;
  memberCount: number;
  dayCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AffectedDayWarning {
  dayId: string;
  dayNumber: number;
  date: string;
  title: string | null;
  activityCount: number;
}

export interface ShrinkDatesConflictPayload {
  requiresConfirmation: true;
  affectedDays: AffectedDayWarning[];
  totalAffectedActivities: number;
  message: string;
}

export interface ListTripsParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface CreateTripPayload {
  title: string;
  destination: string;
  description?: string;
  coverImageUrl?: string | null;
  startDate: string;
  endDate: string;
  budgetAmount?: number | null;
  currency?: string;
}

export interface UpdateTripPayload {
  title?: string;
  destination?: string;
  description?: string | null;
  coverImageUrl?: string | null;
  startDate?: string;
  endDate?: string;
  budgetAmount?: number | null;
  currency?: string;
  confirmShrinkDates?: boolean;
}
