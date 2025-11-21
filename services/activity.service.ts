import { UserActivity } from "@/types";
import api from "./api";

export const activityService = {
  async getAllActivities(): Promise<UserActivity[]> {
    const response = await api.get<UserActivity[]>("/activity");
    return response.data;
  },

  async getActivitiesByUser(userId: number): Promise<UserActivity[]> {
    const response = await api.get<UserActivity[]>(
      `/activity?user_id=${userId}`
    );
    return response.data;
  },
};
