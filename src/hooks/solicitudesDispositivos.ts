import { queryOptions } from "@tanstack/react-query";
import API from "@/services";

export const solicitudesDispositivosQuery = queryOptions({
  queryKey: ["devices"],
  queryFn: ({ signal }) => API.devices.solicitudes(signal),
  staleTime: 30_000,
});
