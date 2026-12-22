import { handleReorder } from "@/lib/admin-crud";
import { Education } from "@/models";

export async function PATCH(request: Request) {
  return handleReorder(request, Education, "Education", ["education"]);
}
