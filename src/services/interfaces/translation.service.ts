import type {
  BilingualList,
  BilingualText,
} from "@/types/common";

export interface ProjectTranslationFields {
  title: BilingualText;
  summary: BilingualText;
  metrics_strip: {
    data_input: BilingualText;
    core_logic: BilingualText;
    impact: BilingualText;
  };
  problem_data: BilingualText;
  pipeline_logic: BilingualText;
  impact_result: BilingualText;
}

export interface ExperienceTranslationFields {
  role_title: BilingualText;
  highlights: BilingualList;
}

export interface ITranslationService {
  translateProject(
    source: ProjectTranslationFields,
  ): Promise<ProjectTranslationFields>;
  translateExperience(
    source: ExperienceTranslationFields,
  ): Promise<ExperienceTranslationFields>;
}
