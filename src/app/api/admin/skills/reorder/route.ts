import { handleReorder } from "@/lib/admin-crud";
import { SkillCategory } from "@/models";

export async function PATCH(request: Request) {
  return handleReorder(request, SkillCategory, "SkillCategory", ["skills"]);
}
