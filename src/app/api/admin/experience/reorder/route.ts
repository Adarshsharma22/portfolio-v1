import { handleReorder } from "@/lib/admin-crud";
import { Experience } from "@/models";

export async function PATCH(request: Request) {
  return handleReorder(request, Experience, "Experience", ["experience"]);
}
