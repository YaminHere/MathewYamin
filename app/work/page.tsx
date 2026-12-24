import { getCanvasProjects } from "./project-library";
import WorkPage from "./work-page";

export const dynamic = "force-dynamic";

export default async function WorkRoutePage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const [projects, params] = await Promise.all([
    getCanvasProjects(),
    searchParams,
  ]);

  return (
    <WorkPage
      isAdmin={false}
      initialProjects={projects}
      from={params.from}
    />
  );
}