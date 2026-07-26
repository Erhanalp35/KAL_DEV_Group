export type TeamRoleFormField =
  | "title"
  | "roleType"
  | "description"
  | "responsibilities"
  | "requirements"
  | "experienceLevel"
  | "workType"
  | "commitment"
  | "openings";

export type TeamRoleActionState = {
  message?: string;
  fieldErrors?: Partial<Record<TeamRoleFormField, string[]>>;
};

export type ApplicationFormField =
  | "message"
  | "experienceSummary"
  | "portfolioUrl";

export type ApplicationActionState = {
  message?: string;
  fieldErrors?: Partial<Record<ApplicationFormField, string[]>>;
};

