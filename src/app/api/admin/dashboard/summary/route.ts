import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { SINGLETON_KEY } from "@/lib/constants";
import { connectDB } from "@/lib/db";
import { getEmailProviderStatus } from "@/lib/email";
import {
  ContactMessage,
  Education,
  Experience,
  Project,
  ResumeAsset,
  SkillCategory,
  SocialLink,
  ThemeSettings,
} from "@/models";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    await connectDB();

    const [
      totalProjects,
      publishedProjects,
      skillCategories,
      experienceCount,
      educationCount,
      socialCount,
      unreadMessages,
      totalMessages,
      activeResume,
      themeSettings,
      recentMessages,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ status: "published" }),
      SkillCategory.countDocuments(),
      Experience.countDocuments(),
      Education.countDocuments(),
      SocialLink.countDocuments(),
      ContactMessage.countDocuments({ status: "unread" }),
      ContactMessage.countDocuments(),
      ResumeAsset.findOne({ isActive: true })
        .select("label versionTag downloadCount uploadedAt")
        .lean(),
      ThemeSettings.findOne({ key: SINGLETON_KEY })
        .select("defaultTheme")
        .lean(),
      ContactMessage.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name email subject status emailNotificationStatus createdAt")
        .lean(),
    ]);

    return apiSuccess({
      counts: {
        totalProjects,
        publishedProjects,
        skillCategories,
        experienceCount,
        educationCount,
        socialCount,
        unreadMessages,
        totalMessages,
      },
      activeTheme: themeSettings?.defaultTheme ?? "black",
      activeResume: activeResume
        ? {
            label: activeResume.label,
            versionTag: activeResume.versionTag,
            downloadCount: activeResume.downloadCount,
            uploadedAt: activeResume.uploadedAt,
          }
        : null,
      recentMessages: recentMessages.map((m) => ({
        id: String(m._id),
        name: m.name,
        email: m.email,
        subject: m.subject,
        status: m.status,
        emailNotificationStatus: m.emailNotificationStatus,
        createdAt: m.createdAt,
      })),
      services: {
        database: "connected",
        cloudinaryConfigured: isCloudinaryConfigured(),
        email: getEmailProviderStatus(),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
