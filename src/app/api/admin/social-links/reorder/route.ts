import { handleReorder } from "@/lib/admin-crud";
import { SocialLink } from "@/models";

export async function PATCH(request: Request) {
  return handleReorder(request, SocialLink, "SocialLink", ["social"], [
    "/",
    "/projects/[slug]",
  ]);
}
