import { handleReorder } from "@/lib/admin-crud";
import { Project } from "@/models";

export async function PATCH(request: Request) {
  return handleReorder(request, Project, "Project", ["projects"], [
    "/",
    "/projects/[slug]",
  ]);
}
