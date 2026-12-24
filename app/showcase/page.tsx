import { getCanvasProjects } from "@/app/work/project-library";
import { ShowcaseClient } from "./showcase-client";

export const dynamic = "force-dynamic";

export default async function ShowcasePage() {
  const projects = await getCanvasProjects();

  const filteredProjects = projects.filter(
    (project) => project.thumbnail?.src
  );

  const featuredProjects = projects.filter(
    (project) => project.homepage?.featured === true
  );

  return (
    <ShowcaseClient
      initialProjects={filteredProjects}
      featuredProjects={featuredProjects}
    />
  );
}