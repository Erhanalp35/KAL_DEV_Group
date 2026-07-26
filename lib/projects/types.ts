export type ProjectFormField =
  | "title"
  | "shortDescription"
  | "description"
  | "kind"
  | "category"
  | "genres"
  | "engine"
  | "platforms"
  | "status"
  | "visibility"
  | "teamSize"
  | "maxTeamSize";

export type ProjectActionState = {
  message?: string;
  fieldErrors?: Partial<Record<ProjectFormField, string[]>>;
};
