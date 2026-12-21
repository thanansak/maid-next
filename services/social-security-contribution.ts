import { createCrudService } from "@/lib/create-service";
import type {
  SocialSecurityContributionData,
  SocialSecurityContributionFormData,
} from "@/types/social-security-contribution";

export const socialSecurityContributionService = createCrudService<
  SocialSecurityContributionData,
  SocialSecurityContributionFormData
>("/api/social-security-contributions");
