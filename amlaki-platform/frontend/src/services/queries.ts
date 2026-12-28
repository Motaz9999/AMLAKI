import { queryOptions } from "@tanstack/react-query";
import { getProfile, getNotifications } from "./api";
export const profileQuery = (id: string) =>
  queryOptions({ queryKey: ["profile", id], queryFn: () => getProfile(id) });
export const feedQuery = (id: string) =>
  queryOptions({
    queryKey: ["notifications", id],
    queryFn: () => getNotifications(id),
  });
