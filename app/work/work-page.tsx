"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type WheelEvent,
} from "react";

import { useRouter, useSearchParams } from "next/navigation";
import { projectManifest } from "@/data/project-manifest";
import { optimizeImage } from "@/lib/image-optimizer";
import Link from "next/link";
import MobileWorkPage from "./components/mobile-work-page";


import type { CanvasProject } from "./project-library";

type ProjectFrame = {
  id: string;
  title: string;
  type: "image" | "video" | "gif" | "pdf";
  src: string;
  storageKey?: string;
  assetId?: string;
  publicId?: string;
  resourceType?: string;
  position: {
    x: number;
    y: number;
  };
  width?: number;
  height?: number;
  zIndex?: number;
};

type FrameSize = {
  width: number;
  height: number;
};

type ProjectThumbnail = {
  type: "image" | "video" | "gif";
  src: string;
  storageKey?: string;
  width?: number;
  height?: number;
  assetId?: string;
  publicId?: string;
  resourceType?: string;
};

type Project = {
  id: string;
  title: string;
  year: number;
  classifications: string[];
    homepage?: {
    featured?: boolean;
  };
  position: {
    x: number;
    y: number;
  };
  scale?: number;
  thumbnail?: ProjectThumbnail;
  frames: ProjectFrame[];
};


const getProjectThumbnail = (
  project: Project
): ProjectThumbnail | undefined => {
  if (project.thumbnail?.src) {
    return project.thumbnail;
  }

  return undefined;
};

const sections = [
  { id: "brand", label: "Brand" },
  { id: "product", label: "Product" },
  { id: "web", label: "Web" },
  { id: "campaigns", label: "Campaigns" },
  { id: "visual", label: "Visual" },
];

const MIN_SCALE = 0.3;
const MAX_SCALE = 4;
const PROJECT_PADDING = 24;
const FRAME_RADIUS = 8;

const INITIAL_CAMERA = {
  x: 0,
  y: 0,
  scale: 0.7,
};

const CLASSIFICATIONS = [
  "brand",
  "product",
  "web",
  "campaigns",
  "visual",
  "illustration",
];

const getProjectSize = (
  project: Project,
  _frameSizes: Record<string, FrameSize> = {},
  _framePositions: Record<string, { x: number; y: number }> = {}
) => {
  const padding = PROJECT_PADDING;
  const thumbnail = getProjectThumbnail(project);

  const maxWidth = 420;
  const maxHeight = 300;

  const originalWidth = thumbnail?.width ?? maxWidth;
  const originalHeight = thumbnail?.height ?? maxHeight;

  // Normalize large thumbnails while preserving aspect ratio.
  const fitScale = Math.min(
    1,
    maxWidth / originalWidth,
    maxHeight / originalHeight
  );

  const width = originalWidth * fitScale;
  const height = originalHeight * fitScale;

  return {
    width: width + padding * 2,
    height: height + padding * 2,
  };
};

const getScaledProjectSize = (
  project: Project,
  frameSizes: Record<string, FrameSize> = {},
  framePositions: Record<
    string,
    { x: number; y: number }
  > = {},
  projectScales: Record<string, number> = {}
) => {
  const size = getProjectSize(
    project,
    frameSizes,
    framePositions
  );

  const scale =
    projectScales[project.id] ?? 1;

  return {
    width: size.width * scale,
    height: size.height * scale,
  };
};

const buildCollageLayout = (
  projects: Project[],
  focalId: string,
  anchorX: number,
  anchorY: number,
  frameSizes: Record<string, FrameSize> = {},
  framePositions: Record<
    string,
    { x: number; y: number }
  > = {},
  projectScales: Record<string, number> = {},
  gap = 100
) => {
  const positions: Record<
    string,
    { x: number; y: number }
  > = {};

  const focalProject =
    projects.find(
      (project) =>
        project.id === focalId
    );

  if (!focalProject) {
    return positions;
  }

  const focalSize =
  getScaledProjectSize(
    focalProject,
    frameSizes,
    framePositions,
    projectScales
  );

  // ------------------------------------------------
  // FOCAL PROJECT
  // ------------------------------------------------

  positions[focalId] = {
    x:
      anchorX -
      focalSize.width / 2,

    y:
      anchorY -
      focalSize.height / 2,
  };

  // ------------------------------------------------
  // OTHER PROJECTS
  // ------------------------------------------------

  const remainingProjects =
    projects
      .filter(
        (project) =>
          project.id !== focalId
      )
      .sort((a, b) => {
        const sizeA =
  getScaledProjectSize(
    a,
    frameSizes,
    framePositions,
    projectScales
  );

const sizeB =
  getScaledProjectSize(
    b,
    frameSizes,
    framePositions,
    projectScales
  );

        return (
          sizeB.width *
            sizeB.height -
          sizeA.width *
            sizeA.height
        );
      });

  // ------------------------------------------------
  // CANDIDATE POSITIONS
  // ------------------------------------------------

  const getCandidates = (
    project: Project
  ) => {
    const size =
  getScaledProjectSize(
    project,
    frameSizes,
    framePositions,
    projectScales
  );

    const candidates: {
      x: number;
      y: number;
    }[] = [];

    Object.entries(
      positions
    ).forEach(
      ([placedId, position]) => {
        const placedProject =
          projects.find(
            (item) =>
              item.id === placedId
          );

        if (!placedProject) {
          return;
        }

        const placedSize =
  getScaledProjectSize(
    placedProject,
    frameSizes,
    framePositions,
    projectScales
  );

        // Right
        candidates.push({
          x:
            position.x +
            placedSize.width +
            gap,

          y:
            position.y,
        });

        // Left
        candidates.push({
          x:
            position.x -
            size.width -
            gap,

          y:
            position.y,
        });

        // Bottom
        candidates.push({
          x:
            position.x,

          y:
            position.y +
            placedSize.height +
            gap,
        });

        // Top
        candidates.push({
          x:
            position.x,

          y:
            position.y -
            size.height -
            gap,
        });

        // Diagonal
        candidates.push({
          x:
            position.x +
            placedSize.width +
            gap,

          y:
            position.y +
            placedSize.height -
            size.height,
        });

        candidates.push({
          x:
            position.x -
            size.width -
            gap,

          y:
            position.y +
            placedSize.height -
            size.height,
        });

        candidates.push({
          x:
            position.x +
            placedSize.width -
            size.width,

          y:
            position.y +
            placedSize.height +
            gap,
        });

        candidates.push({
          x:
            position.x +
            placedSize.width -
            size.width,

          y:
            position.y -
            size.height -
            gap,
        });
      }
    );

    return candidates;
  };

  // ------------------------------------------------
  // RECTANGLE COLLISION
  // ------------------------------------------------

  const overlaps = (
    x: number,
    y: number,
    width: number,
    height: number
  ) => {
    return Object.entries(
      positions
    ).some(
      ([projectId, position]) => {
        const other =
          projects.find(
            (project) =>
              project.id ===
              projectId
          );

        if (!other) {
          return false;
        }

        const otherSize =
  getScaledProjectSize(
    other,
    frameSizes,
    framePositions,
    projectScales
  );

        return !(
          x +
            width +
            gap <=
            position.x ||
          x >=
            position.x +
              otherSize.width +
              gap ||
          y +
            height +
            gap <=
            position.y ||
          y >=
            position.y +
              otherSize.height +
              gap
        );
      }
    );
  };

  // ------------------------------------------------
  // PLACE PROJECTS
  // ------------------------------------------------

  remainingProjects.forEach(
    (project) => {
      const size =
  getScaledProjectSize(
    project,
    frameSizes,
    framePositions,
    projectScales
  );

      const candidates =
        getCandidates(project);

      let bestCandidate:
        | {
            x: number;
            y: number;
          }
        | null = null;

      let bestScore =
        Infinity;

      candidates.forEach(
        (candidate) => {
          if (
            overlaps(
              candidate.x,
              candidate.y,
              size.width,
              size.height
            )
          ) {
            return;
          }

          const centerX =
            candidate.x +
            size.width / 2;

          const centerY =
            candidate.y +
            size.height / 2;

          const distance =
            Math.hypot(
              centerX -
                anchorX,
              centerY -
                anchorY
            );

          const verticalPenalty =
            Math.abs(
              centerY -
                anchorY
            ) * 0.15;

          const score =
            distance +
            verticalPenalty;

          if (
            score <
            bestScore
          ) {
            bestScore =
              score;

            bestCandidate =
              candidate;
          }
        }
      );

      // Fallback
      if (!bestCandidate) {
        bestCandidate = {
          x:
            anchorX +
            gap,

          y:
            anchorY +
            gap,
        };

        let attempts = 0;

        while (
          overlaps(
            bestCandidate.x,
            bestCandidate.y,
            size.width,
            size.height
          ) &&
          attempts < 100
        ) {
          bestCandidate.x +=
            size.width +
            gap;

          attempts++;
        }
      }

      positions[project.id] =
        bestCandidate;
    }
  );

  return positions;
};

type WorkPageProps = {
  isAdmin?: boolean;
  initialProjects?: CanvasProject[];
  from?: string;
};

export default function WorkPage({
  isAdmin = false,
  initialProjects,
  from,
}: WorkPageProps) {
  
  const searchParams =
    useSearchParams();
    const router = useRouter();

  const viewportRef =
    useRef<HTMLDivElement>(null);

  const lastThumbnailPlaybackUpdateRef =
    useRef(0);

    const lastOverlayUpdateRef = useRef(0);

  const canvasRef =
  useRef<HTMLDivElement>(null);

  const [canvasReady, setCanvasReady] = useState(false);
  const canvasReadyRef = useRef(false);
  const [showMobileRecommendation, setShowMobileRecommendation] = useState(false);

useEffect(() => {
  const cameFromHome = searchParams.get("from") === "home";
  const isMobile = window.matchMedia("(max-width: 767px)").matches;

  if (cameFromHome && isMobile) {
    setShowMobileRecommendation(true);
    router.replace("/work", { scroll: false });
  }
}, [searchParams, router]);

  const screenLabelLayerRef =
    useRef<HTMLDivElement | null>(null);

  // --------------------------------------------------
  // CAMERA
  // --------------------------------------------------

  const camera = useRef({
    ...INITIAL_CAMERA,
  });

  const targetCamera = useRef({
    ...INITIAL_CAMERA,
  });

  const animationFrame =
    useRef<number | null>(null);

  // --------------------------------------------------
  // CANVAS DRAGGING
  // --------------------------------------------------

  const [dragging, setDragging] =
    useState(false);

  const dragStart = useRef({
    x: 0,
    y: 0,
  });

  const onboardingPanTriggered = useRef(false);

  const cameraStart = useRef({
    x: 0,
    y: 0,
  });

  // --------------------------------------------------
  // PROJECT POSITIONS
  // --------------------------------------------------

  const [projects, setProjects] =
    useState<Project[]>([]);

  const [projectPositions, setProjectPositions] =
    useState<
      Record<
        string,
        { x: number; y: number }
      >
    >({});

  const [physicsPositions, setPhysicsPositions] =
    useState<
      Record<
        string,
        { x: number; y: number }
      >
    >({});

    const [projectScales, setProjectScales] =
  useState<Record<string, number>>({});


  const [overflowingProjectTitles, setOverflowingProjectTitles] =
  useState<Record<string, boolean>>({});

  const [frameSizes, setFrameSizes] =
    useState<
      Record<string, FrameSize>
    >({});

  const [framePositions, setFramePositions] =
    useState<
      Record<
        string,
        { x: number; y: number }
      >
    >({});


    const [creatingProject, setCreatingProject] =
  useState(false);

const [isSaving, setIsSaving] =
  useState(false);

const [newProjectTitle, setNewProjectTitle] =
  useState("");

const [newProjectYear, setNewProjectYear] =
  useState(new Date().getFullYear());

const [newProjectClassifications, setNewProjectClassifications] =
  useState<string[]>(["brand"]);

  const [projectHeaderWidths, setProjectHeaderWidths] =
  useState<Record<string, number>>({});

  const [projectHeaderModes, setProjectHeaderModes] =
  useState<
    Record<
      string,
      "full" | "short" | "arrow"
    >
  >({});

    const [hoveredProjectId, setHoveredProjectId] =
  useState<string | null>(null);
  const [hoveredFrameId, setHoveredFrameId] =
  useState<string | null>(null);

  const [editingProject, setEditingProject] =
  useState<string | null>(null);

  const [editingFrameTitle, setEditingFrameTitle] =
  useState<string | null>(null);

  const [selectingFrameMedia, setSelectingFrameMedia] =
  useState<string | null>(null);

  const [hoveredProjectHeaderId, setHoveredProjectHeaderId] =
  useState<string | null>(null)

  const [hoveredEditProject, setHoveredEditProject] =
  useState<string | null>(null);

  const [hoveredProject, setHoveredProject] =
  useState<string | null>(null);

  const [projectZIndexes, setProjectZIndexes] =
  useState<Record<string, number>>({});

  const [uploadingFrameMedia, setUploadingFrameMedia] =
  useState(false);

  const [draggingThumbnailProjectId, setDraggingThumbnailProjectId] =
  useState<string | null>(null);

const [uploadProgress, setUploadProgress] =
  useState({
    current: 0,
    total: 0,
  });


    const projectsRef = useRef<Project[]>([]);
const projectPositionsRef =
  useRef<Record<string, { x: number; y: number }>>({});
const physicsPositionsRef =
  useRef<Record<string, { x: number; y: number }>>({});
const projectScalesRef =
  useRef<Record<string, number>>({});
const framePositionsRef =
  useRef<Record<string, { x: number; y: number }>>({});

  const frameFileInputRef =
  useRef<HTMLInputElement | null>(null);

  const pendingThumbnailDropProjectId = useRef<string | null>(null);

  const projectZIndexesRef =
  useRef<Record<string, number>>({});

  const saveInProgress =
  useRef(false);
const savedProjectsRef =
  useRef<Record<string, Project>>({});

  const frameLabelRefs =
  useRef<Record<string, HTMLDivElement | null>>({});
  const projectHeaderRefs =
  useRef<Record<string, HTMLDivElement | null>>({});
  const projectElementRefs =
  useRef<Record<string, HTMLDivElement | null>>({});

  const projectTitleRefs =
  useRef<Record<string, HTMLElement | null>>({});


  const editPopoverCloseTimeout =
  useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const projectBoundaryRefs =
  useRef<Record<string, HTMLDivElement | null>>({});
  const frameElementRefs =
  useRef<Record<string, HTMLDivElement | null>>({});

  const activePointers = useRef<
  Map<number, { x: number; y: number }>
>(new Map());


projectsRef.current = projects;
projectPositionsRef.current = projectPositions;
physicsPositionsRef.current = physicsPositions;
projectScalesRef.current = projectScales;
framePositionsRef.current = framePositions;

projectZIndexesRef.current = projectZIndexes;


  const pinchStart = useRef<{
  distance: number;
  scale: number;
  midpointX: number;
  midpointY: number;
  worldX: number;
  worldY: number;
} | null>(null);

  const [unlockedProjects, setUnlockedProjects] =
    useState<
      Record<string, boolean>
    >({});

  const [
    activeClassification,
    setActiveClassification,
  ] = useState<string | null>(null);

  const [
  collageReady,
  setCollageReady,
] = useState(false);

  const attractionPoint =
    useRef<{
      x: number;
      y: number;
    } | null>(null);

  const activeTargets =
    useRef<
      Record<
        string,
        { x: number; y: number }
      >
    >({});

  const inactiveTargets =
    useRef<
      Record<
        string,
        { x: number; y: number }
      >
    >({});

  const focalProjectId =
    useRef<string | null>(null);

  const projectDrag =
    useRef<{
      id: string;
      startX: number;
      startY: number;
      projectX: number;
      projectY: number;
    } | null>(null);

    const projectResize = useRef<{
  id: string;
  startX: number;
  startY: number;
  scale: number;
  width: number;
  height: number;
} | null>(null);

  const frameDrag =
    useRef<{
      projectId: string;
      frameId: string;
      startX: number;
      startY: number;
      frameX: number;
      frameY: number;
    } | null>(null);

  const frameResize =
    useRef<{
      projectId: string;
      frameId: string;
      startX: number;
      startY: number;
      width: number;
      height: number;
    } | null>(null);

  // --------------------------------------------------
  // PROJECT LOCK
  // --------------------------------------------------

  const toggleProjectLock = (
    projectId: string
  ) => {

if (!isAdmin) {
  return;
}

    setUnlockedProjects(
      (current) => ({
        ...current,
        [projectId]:
          !current[projectId],
      })
    );
  };


const deleteProject = async (
  projectId: string
) => {
  if (!isAdmin) return;

  if (!unlockedProjects[projectId]) {
    return;
  }

  const project =
    projectsRef.current.find(
      (project) =>
        project.id === projectId
    );

  if (!project) {
    return;
  }

  const confirmed =
    window.confirm(
      `Delete "${project.title}" and all of its frames? This cannot be undone.`
    );

  if (!confirmed) {
    return;
  }

  try {
    const response =
      await fetch(
        "/api/work/delete",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            projectId,
            type: "project",
          }),
        }
      );

    const result =
      await response.json();

    if (!response.ok) {
      throw new Error(
        result.error ||
          "Failed to delete project"
      );
    }

    // Remove project
    setProjects((current) =>
      current.filter(
        (project) =>
          project.id !== projectId
      )
    );

    // Remove project position
    setProjectPositions((current) => {
      const next = {
        ...current,
      };

      delete next[projectId];

      return next;
    });

    // Remove physics position
    setPhysicsPositions((current) => {
      const next = {
        ...current,
      };

      delete next[projectId];

      return next;
    });

    // Remove project scale
    setProjectScales((current) => {
      const next = {
        ...current,
      };

      delete next[projectId];

      return next;
    });

    // Remove frame positions
    setFramePositions((current) => {
      const next = {
        ...current,
      };

      project.frames.forEach((frame) => {
        delete next[
          `${projectId}:${frame.id}`
        ];
      });

      return next;
    });

    // Remove frame sizes
    setFrameSizes((current) => {
      const next = {
        ...current,
      };

      project.frames.forEach((frame) => {
        delete next[
          `${projectId}:${frame.id}`
        ];
      });

      return next;
    });

    // Remove z-index
    setProjectZIndexes((current) => {
      const next = {
        ...current,
      };

      delete next[projectId];

      return next;
    });

    // Remove unlock state
    setUnlockedProjects((current) => {
      const next = {
        ...current,
      };

      delete next[projectId];

      return next;
    });

    // Remove refs
    delete projectElementRefs.current[
      projectId
    ];

    delete projectHeaderRefs.current[
      projectId
    ];

    delete projectTitleRefs.current[
      projectId
    ];

    delete projectBoundaryRefs.current[
      projectId
    ];

    // Remove saved snapshot
    delete savedProjectsRef.current[
      projectId
    ];

    // Remove refs used by save/physics
    delete projectPositionsRef.current[
      projectId
    ];

    delete physicsPositionsRef.current[
      projectId
    ];

    delete projectScalesRef.current[
      projectId
    ];

    delete projectZIndexesRef.current[
      projectId
    ];

    console.log(
      "PROJECT DELETED:",
      projectId
    );
  } catch (error) {
  console.error(
    "PROJECT DELETE ERROR:",
    error
  );

  alert(
    error instanceof Error
      ? error.message
      : "Failed to delete project."
  );
}
};


  const saveProject = async (
  projectId: string,
  savedPosition?: {
    x: number;
    y: number;
  },
  projectOverride?: Project
): Promise<boolean> => {
  const project =
    projectOverride ??
    projectsRef.current.find(
      (item) => item.id === projectId
    );

  if (!project) return false;

  const saved =
    savedProjectsRef.current[projectId];

  const position =
    savedPosition ??
    projectPositionsRef.current[projectId] ??
    project.position;

  const scale =
    projectScalesRef.current[projectId] ??
    project.scale ??
    1;

  const currentFrames = project.frames.map((frame) => {
    const key = `${projectId}:${frame.id}`;

    const framePosition =
      framePositionsRef.current[key] ??
      frame.position;

    const frameSize = frameSizes[key];

    return {
      id: frame.id,
      title: frame.title,
      type: frame.type,
      src: frame.src,
      storageKey: frame.storageKey,
      position: framePosition,
      ...(frameSize
        ? {
            width: frameSize.width,
            height: frameSize.height,
          }
        : frame.width !== undefined &&
          frame.height !== undefined
        ? {
            width: frame.width,
            height: frame.height,
          }
        : {}),
      ...(frame.zIndex !== undefined
        ? { zIndex: frame.zIndex }
        : {}),
    };
  });

  const same = (a: unknown, b: unknown) =>
    JSON.stringify(a) === JSON.stringify(b);

  const positionChanged =
    !saved || !same(position, saved.position);

  const scaleChanged =
    !saved || scale !== (saved.scale ?? 1);

  const titleChanged =
    !saved || project.title !== saved.title;

  const classificationsChanged =
    !saved ||
    !same(project.classifications, saved.classifications);

  const yearChanged =
    !saved || project.year !== saved.year;

  const thumbnailChanged =
    !saved ||
    !same(
      project.thumbnail ?? null,
      saved.thumbnail ?? null
    );

  const frameUpdates: Array<Record<string, unknown>> = [];

if (saved) {
  for (const frame of currentFrames) {
    const savedFrame = saved.frames.find(
      (item) => item.id === frame.id
    );

    if (!savedFrame) continue;

    const update: Record<string, unknown> = {
      id: frame.id,
    };

    // Only include position if it changed.
    if (!same(frame.position, savedFrame.position)) {
      update.position = frame.position;
    }

    // Only include dimensions if they changed.
    const currentHasSize =
      typeof frame.width === "number" &&
      typeof frame.height === "number";

    const savedHasSize =
      typeof savedFrame.width === "number" &&
      typeof savedFrame.height === "number";

    if (
      currentHasSize &&
      (!savedHasSize ||
        frame.width !== savedFrame.width ||
        frame.height !== savedFrame.height)
    ) {
      update.width = frame.width;
      update.height = frame.height;
    }

    // Only include z-index if it changed.
    if (
      typeof frame.zIndex === "number" &&
      frame.zIndex !== savedFrame.zIndex
    ) {
      update.zIndex = frame.zIndex;
    }

    // An update containing only an ID has no changes.
    if (Object.keys(update).length > 1) {
      frameUpdates.push(update);
    }
  }
}

const framesChanged = frameUpdates.length > 0;

  // Nothing changed. Do not make an API request.
  if (
    !positionChanged &&
    !scaleChanged &&
    !titleChanged &&
    !classificationsChanged &&
    !yearChanged &&
    !thumbnailChanged &&
    !framesChanged
  ) {
    return true;
  }

  const payload: Record<string, unknown> = {
    projectId,
  };

  if (titleChanged) {
    payload.projectTitle = project.title;
  }

  if (positionChanged) {
    payload.projectPosition = position;
  }

  if (scaleChanged) {
    payload.projectScale = scale;
  }

  if (classificationsChanged) {
    payload.projectClassifications =
      project.classifications;
  }

  if (yearChanged) {
    payload.projectYear = project.year;
  }

  if (thumbnailChanged) {
    payload.thumbnail = project.thumbnail ?? null;
  }

  // Send only changed frame properties.
if (framesChanged) {
  payload.frameUpdates = frameUpdates;
}

  console.log("SAVING CHANGED PROJECT:", {
    projectId,
    positionChanged,
    scaleChanged,
    titleChanged,
    classificationsChanged,
    yearChanged,
    thumbnailChanged,
    framesChanged,
  });

  try {
    const response = await fetch("/api/work/save", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error ||
          `Save failed with status ${response.status}`
      );
    }

    // Update the saved snapshot only after successful persistence.
    savedProjectsRef.current[projectId] = {
      ...structuredClone(project),
      position: { ...position },
      scale,
      frames: currentFrames.map((frame) => ({
        ...frame,
        position: { ...frame.position },
      })),
    };

    console.log("PROJECT SAVE SUCCESS:", projectId);

    return true;
  } catch (error) {
    console.error("PROJECT SAVE ERROR:", error);
    return false;
  }
};


const saveAllProjects = async () => {
  if (!isAdmin) return;

  if (saveInProgress.current) {
    console.log("SAVE ALREADY IN PROGRESS");
    return;
  }

  saveInProgress.current = true;
  setIsSaving(true);

  try {
    const failedProjectIds: string[] = [];

    const saveResults = await Promise.all(
  projectsRef.current.map(async (project) => ({
    projectId: project.id,
    saved: await saveProject(project.id),
  }))
);

failedProjectIds.push(
  ...saveResults
    .filter((result) => !result.saved)
    .map((result) => result.projectId)
);

    if (failedProjectIds.length > 0) {
      throw new Error(
        `Failed to save ${failedProjectIds.length} project(s): ${failedProjectIds.join(", ")}`
      );
    }

    console.log("========== SAVE COMPLETE ==========");
  } catch (error) {
    console.error("SAVE ALL ERROR:", error);

    alert(
      error instanceof Error
        ? error.message
        : "Failed to save projects."
    );
  } finally {
    saveInProgress.current = false;
    setIsSaving(false);
  }
};

useEffect(() => {
  const observers: ResizeObserver[] = [];

  projects.forEach((project) => {
    const element =
      projectTitleRefs.current[project.id];

    if (!element) return;

    const checkOverflow = () => {
      const overflowing =
        element.scrollWidth >
        element.clientWidth + 1;

      setOverflowingProjectTitles(
        (current) => {
          if (
            current[project.id] ===
            overflowing
          ) {
            return current;
          }

          return {
            ...current,
            [project.id]: overflowing,
          };
        }
      );
    };

    checkOverflow();

    const observer =
      new ResizeObserver(checkOverflow);

    observer.observe(element);

    observers.push(observer);
  });

  return () => {
    observers.forEach((observer) =>
      observer.disconnect()
    );
  };
}, [
  projects,
  projectScales,
  frameSizes,
  framePositions,
  activeClassification,
]);

  // --------------------------------------------------
// LOAD PROJECTS
// --------------------------------------------------

useEffect(() => {
  const loadProjects = async () => {
  console.log("LOAD PROJECTS RUN");

  const projectsResponse = await fetch("/api/work/projects");

  if (!projectsResponse.ok) {
    throw new Error("Failed to load project list");
  }

  const {
    projects: loadedProjectData,
  }: {
    projects: Project[];
  } = await projectsResponse.json();

  const loadedProjects = loadedProjectData;

  setProjects(loadedProjects);

  savedProjectsRef.current = Object.fromEntries(
    loadedProjectData.map((project) => [
      project.id,
      structuredClone(project),
    ])
  );

  const initialProjectScales = Object.fromEntries(
    loadedProjects.map((project) => [
      project.id,
      project.scale ?? 1,
    ])
  );

  setProjectScales(initialProjectScales);

  const initialPositions = Object.fromEntries(
    loadedProjects.map((project) => [
      project.id,
      {
        x: project.position.x,
        y: project.position.y,
      },
    ])
  );

  const initialFramePositions: Record<
    string,
    { x: number; y: number }
  > = {};

  for (const project of loadedProjects) {
    for (const frame of project.frames) {
      initialFramePositions[`${project.id}:${frame.id}`] = {
        x: frame.position.x,
        y: frame.position.y,
      };
    }
  }

  const initialFrameSizes: Record<
    string,
    { width: number; height: number }
  > = {};

  for (const project of loadedProjects) {
    for (const frame of project.frames) {
      if (
        frame.width !== undefined &&
        frame.height !== undefined
      ) {
        initialFrameSizes[`${project.id}:${frame.id}`] = {
          width: frame.width,
          height: frame.height,
        };
      }
    }
  }

  setProjectPositions(initialPositions);
  setFramePositions(initialFramePositions);
  setFrameSizes(initialFrameSizes);

  requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    if (
      viewportRef.current &&
      canvasRef.current &&
      viewportRef.current.clientWidth > 0 &&
      viewportRef.current.clientHeight > 0 &&
      loadedProjects.length > 0
    ) {
            canvasReadyRef.current = true;
      setCanvasReady(true);

    }
  });
});
};

  loadProjects().catch(
    console.error
  );
}, []);


useEffect(() => {
  const projectId =
    searchParams.get("project");

  if (!projectId) {
    return;
  }

  if (projects.length === 0) {
    return;
  }

  const project =
    projects.find(
      (item) =>
        item.id === projectId
    );

  if (!project) {
    return;
  }

  const viewport =
    viewportRef.current;

  if (!viewport) {
    return;
  }

  const rect =
    viewport.getBoundingClientRect();

  const position =
    physicsPositionsRef.current[
      project.id
    ] ??
    projectPositionsRef.current[
      project.id
    ] ??
    project.position;

  const size =
    getScaledProjectSize(
      project,
      frameSizes,
      framePositions,
      projectScales
    );

  const projectCenterX =
    position.x +
    size.width / 2;

  const projectCenterY =
    position.y +
    size.height / 2;

 const targetScale = Math.min(
  MAX_SCALE,
  Math.max(
    MIN_SCALE,
    (rect.height * 0.7) /
      size.height
  )
);

  targetCamera.current = {
    x:
      rect.width / 2 -
      projectCenterX *
        targetScale,

    y:
      rect.height / 2 -
      projectCenterY *
        targetScale,

    scale:
      targetScale,
  };
}, [
  searchParams,
  projects,
  frameSizes,
  framePositions,
  projectScales,
]);


useEffect(() => {
  if (projects.length === 0) {
    return;
  }

  if (
    typeof window === "undefined" ||
    window.innerWidth >= 768
  ) {
    return;
  }

  const frame = requestAnimationFrame(() => {
    fitProjectsToMobileViewport();
  });

  return () => {
    cancelAnimationFrame(frame);
  };
}, [projects.length, Object.keys(frameSizes).length]);


useEffect(() => {
  const observers: ResizeObserver[] = [];

  Object.entries(projectHeaderRefs.current).forEach(
    ([projectId, element]) => {
      if (!element) return;

      const observer = new ResizeObserver(
        ([entry]) => {
          const width = entry.contentRect.width;

          setProjectHeaderWidths((current) => {
            if (current[projectId] === width) {
              return current;
            }

            return {
              ...current,
              [projectId]: width,
            };
          });
        }
      );

      observer.observe(element);
      observers.push(observer);
    }
  );

  return () => {
    observers.forEach((observer) =>
      observer.disconnect()
    );
  };
}, [projects]);

  // --------------------------------------------------
  // RESOLVE ACTIVE COLLAGE COLLISIONS
  // --------------------------------------------------

  const resolveActiveCollisions = (
  activeProjects: Project[],
  positions: Record<string, { x: number; y: number }>,
  focalId: string | null,
  projectScales: Record<string, number> = {},
  gap = 100
) => {
    const next = {
      ...positions,
    };

    const getPosition = (
      project: Project
    ) =>
      next[project.id] ?? {
        x: 0,
        y: 0,
      };

    /*
     * Repeatedly resolve overlaps.
     *
     * The focal project stays fixed.
     * Other projects move away from it
     * and from one another.
     *
     * This runs again whenever frame
     * positions or sizes change.
     */
    for (
      let pass = 0;
      pass < 12;
      pass++
    ) {
      let changed = false;

      for (
        let i = 0;
        i < activeProjects.length;
        i++
      ) {
        for (
          let j = i + 1;
          j < activeProjects.length;
          j++
        ) {
          const a =
            activeProjects[i];

          const b =
            activeProjects[j];

          const aPosition =
            getPosition(a);

          const bPosition =
            getPosition(b);

          const aSize =
  getScaledProjectSize(
    a,
    frameSizes,
    framePositions,
    projectScales
  );

          const bSize =
  getScaledProjectSize(
    b,
    frameSizes,
    framePositions,
    projectScales
  );

          const aRight =
            aPosition.x +
            aSize.width;

          const bRight =
            bPosition.x +
            bSize.width;

          const aBottom =
            aPosition.y +
            aSize.height;

          const bBottom =
            bPosition.y +
            bSize.height;

          /*
           * Actual separation including
           * breathing room.
           */
          const separated =
            aRight + gap <=
              bPosition.x ||
            bRight + gap <=
              aPosition.x ||
            aBottom + gap <=
              bPosition.y ||
            bBottom + gap <=
              aPosition.y;

          if (separated) {
            continue;
          }

          const overlapX =
            Math.min(
              aRight +
                gap -
                bPosition.x,

              bRight +
                gap -
                aPosition.x
            );

          const overlapY =
            Math.min(
              aBottom +
                gap -
                bPosition.y,

              bBottom +
                gap -
                aPosition.y
            );

          const aCenterX =
            aPosition.x +
            aSize.width / 2;

          const bCenterX =
            bPosition.x +
            bSize.width / 2;

          const aCenterY =
            aPosition.y +
            aSize.height / 2;

          const bCenterY =
            bPosition.y +
            bSize.height / 2;

          const aIsFocal =
            a.id === focalId;

          const bIsFocal =
            b.id === focalId;

          /*
           * Resolve along the axis requiring
           * the least movement.
           */
          if (
            overlapX <=
            overlapY
          ) {
            const aIsLeft =
              aCenterX <
              bCenterX;

            if (aIsFocal) {
              next[b.id] = {
                x:
                  bPosition.x +
                  (aIsLeft
                    ? overlapX
                    : -overlapX),

                y:
                  bPosition.y,
              };
            } else if (
              bIsFocal
            ) {
              next[a.id] = {
                x:
                  aPosition.x +
                  (aIsLeft
                    ? -overlapX
                    : overlapX),

                y:
                  aPosition.y,
              };
            } else {
              const half =
                overlapX / 2;

              next[a.id] = {
                x:
                  aPosition.x +
                  (aIsLeft
                    ? -half
                    : half),

                y:
                  aPosition.y,
              };

              next[b.id] = {
                x:
                  bPosition.x +
                  (aIsLeft
                    ? half
                    : -half),

                y:
                  bPosition.y,
              };
            }
          } else {
            const aIsAbove =
              aCenterY <
              bCenterY;

            if (aIsFocal) {
              next[b.id] = {
                x:
                  bPosition.x,

                y:
                  bPosition.y +
                  (aIsAbove
                    ? overlapY
                    : -overlapY),
              };
            } else if (
              bIsFocal
            ) {
              next[a.id] = {
                x:
                  aPosition.x,

                y:
                  aPosition.y +
                  (aIsAbove
                    ? -overlapY
                    : overlapY),
              };
            } else {
              const half =
                overlapY / 2;

              next[a.id] = {
                x:
                  aPosition.x,

                y:
                  aPosition.y +
                  (aIsAbove
                    ? -half
                    : half),
              };

              next[b.id] = {
                x:
                  bPosition.x,

                y:
                  bPosition.y +
                  (aIsAbove
                    ? half
                    : -half),
              };
            }
          }

          changed = true;
        }
      }

      if (!changed) {
        break;
      }
    }

    return next;
  };

 // --------------------------------------------------
// REBUILD ACTIVE COLLAGE WHEN FRAME GEOMETRY CHANGES
// --------------------------------------------------

useEffect(() => {
  if (
    !activeClassification ||
    projects.length === 0 ||
    !focalProjectId.current
  ) {
    return;
  }

  const activeProjects =
    projects.filter(
      (project) =>
        project.classifications.includes(
          activeClassification
        )
    );

  if (activeProjects.length === 0) {
    return;
  }

  const focalProject =
    activeProjects.find(
      (project) =>
        project.id ===
        focalProjectId.current
    );

  if (!focalProject) {
    return;
  }

  const focalPosition =
    activeTargets.current[
      focalProject.id
    ];

  if (!focalPosition) {
    return;
  }

  const focalSize =
  getScaledProjectSize(
    focalProject,
    frameSizes,
    framePositions,
    projectScales
  );

  // Keep the focal project's CENTER
  // exactly where it currently is.
  const anchorX =
    focalPosition.x +
    focalSize.width / 2;

  const anchorY =
    focalPosition.y +
    focalSize.height / 2;

  // Completely rebuild the collage using
  // the NEW project dimensions.
  const rebuiltLayout =
  buildCollageLayout(
    activeProjects,
    focalProject.id,
    anchorX,
    anchorY,
    frameSizes,
    framePositions,
    projectScales,
    100
  );

  // Final collision pass.
  const resolvedLayout =
  resolveActiveCollisions(
    activeProjects,
    rebuiltLayout,
    focalProject.id,
    projectScales,
    100
  );

  activeTargets.current =
    resolvedLayout;

}, [
  activeClassification,
  projects,
  frameSizes,
  framePositions,
  projectScales,
]);

// --------------------------------------------------
// PROJECT POSITION ANIMATION
// --------------------------------------------------

useEffect(() => {
  if (projects.length === 0) {
    return;
  }

  let frameId: number;

  const animate = () => {
    setPhysicsPositions((current) => {
      const next = {
        ...current,
      };

      let hasMovement = false;

      projects.forEach((project) => {
        const currentPosition =
          current[project.id] ??
          projectPositionsRef.current[project.id] ??
          project.position;

        /*
         * When inside a classification:
         *   activeTargets / inactiveTargets
         *
         * When returning to All Work:
         *   activeTargets contains the normal
         *   saved project positions.
         */
        const target =
          activeTargets.current[project.id] ??
          inactiveTargets.current[project.id];

        if (!target) {
          return;
        }

        const dx =
          target.x -
          currentPosition.x;

        const dy =
          target.y -
          currentPosition.y;

        const distance =
          Math.hypot(dx, dy);

        if (distance < 0.5) {
          next[project.id] = target;
          return;
        }

        hasMovement = true;

        const strength = 0.04;

        next[project.id] = {
          x:
            currentPosition.x +
            dx * strength,

          y:
            currentPosition.y +
            dy * strength,
        };
      });

      return next;
    });

    frameId =
      requestAnimationFrame(
        animate
      );
  };

  frameId =
    requestAnimationFrame(
      animate
    );

  return () => {
    cancelAnimationFrame(
      frameId
    );
  };
}, [projects]);




const updateVideoPlayback = () => {
  const viewport = viewportRef.current;

  if (!viewport) return;

  const rect = viewport.getBoundingClientRect();

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  const {
    x: cameraX,
    y: cameraY,
    scale: cameraScale,
  } = camera.current;

  const now = performance.now();

  const shouldUpdateThumbnails =
    now - lastThumbnailPlaybackUpdateRef.current >= 50;

  if (shouldUpdateThumbnails) {
    lastThumbnailPlaybackUpdateRef.current = now;
  }

  projectsRef.current.forEach((project) => {


    // ------------------------------------------
// PROJECT THUMBNAIL PLAYBACK
// ------------------------------------------

if (shouldUpdateThumbnails) {
  const projectElement =
    projectElementRefs.current[project.id];

  // ------------------------------------------
  // PROJECT FOCUS BLUR
  // ------------------------------------------

  if (projectElement) {
    const cardRect =
      projectElement.getBoundingClientRect();

    const focusHalfWidth = Math.min(300, rect.width / 2);
    const focusHalfHeight = Math.min(300, rect.height / 2);

    const focusLeft = centerX - focusHalfWidth;
    const focusRight = centerX + focusHalfWidth;
    const focusTop = centerY - focusHalfHeight;
    const focusBottom = centerY + focusHalfHeight;

    const distanceX =
      cardRect.right < focusLeft
        ? focusLeft - cardRect.right
        : cardRect.left > focusRight
        ? cardRect.left - focusRight
        : 0;

    const distanceY =
      cardRect.bottom < focusTop
        ? focusTop - cardRect.bottom
        : cardRect.top > focusBottom
        ? cardRect.top - focusBottom
        : 0;

    const availableX = Math.max(
      1,
      rect.width / 2 - focusHalfWidth
    );

    const availableY = Math.max(
      1,
      rect.height / 2 - focusHalfHeight
    );

    const progress = Math.min(
      1,
      Math.max(
        distanceX / availableX,
        distanceY / availableY
      )
    );

    const easedProgress =
      progress * progress * (3 - 2 * progress);

    const blurAmount = 3 * easedProgress;

    projectElement.style.setProperty(
      "--canvas-focus-blur",
      `${blurAmount.toFixed(2)}px`
    );
  }


  const thumbnailVideo =
    projectElement?.querySelector<HTMLVideoElement>(
      "video[data-canvas-thumbnail]"
    );

  if (thumbnailVideo) {
    const videoRect =
      thumbnailVideo.getBoundingClientRect();

    // Focus area adapts to viewport dimensions.
    const focusHalfWidth = Math.min(300, rect.width / 2);
    const focusHalfHeight = Math.min(300, rect.height / 2);

    const focusLeft = rect.left + rect.width / 2 - focusHalfWidth;
    const focusRight = rect.left + rect.width / 2 + focusHalfWidth;

    const focusTop = rect.top + rect.height / 2 - focusHalfHeight;
    const focusBottom = rect.top + rect.height / 2 + focusHalfHeight;

    // Pause only when the entire thumbnail leaves the viewport.
    const completelyOutside =
      videoRect.right <= rect.left ||
      videoRect.left >= rect.right ||
      videoRect.bottom <= rect.top ||
      videoRect.top >= rect.bottom;

    if (completelyOutside) {
      thumbnailVideo.pause();
    } else {
      const distanceX =
        videoRect.right < focusLeft
          ? focusLeft - videoRect.right
          : videoRect.left > focusRight
          ? videoRect.left - focusRight
          : 0;

      const distanceY =
        videoRect.bottom < focusTop
          ? focusTop - videoRect.bottom
          : videoRect.top > focusBottom
          ? videoRect.top - focusBottom
          : 0;

      const availableX =
        Math.max(1, rect.width / 2 - focusHalfWidth);

      const availableY =
        Math.max(1, rect.height / 2 - focusHalfHeight);

      const progress = Math.min(
        1,
        Math.max(
          distanceX / availableX,
          distanceY / availableY
        )
      );

      // Quadratic easing: 1x gradually approaches 0.1x.
      const easedProgress =
          progress * progress * (3 - 2 * progress);

        const speed = 1 - 0.9 * easedProgress;

      if (
        Math.abs(thumbnailVideo.playbackRate - speed) > 0.02
      ) {
        thumbnailVideo.playbackRate = speed;
      }

      if (thumbnailVideo.paused) {
        thumbnailVideo.play().catch(() => {});
      }
    }
  }
}

    // ------------------------------------------
    // PROJECT FRAME VIDEO PLAYBACK
    // ------------------------------------------

    const projectPosition =
      projectPositionsRef.current[project.id] ??
      project.position;

    const projectScale =
      projectScalesRef.current[project.id] ?? 1;

    project.frames.forEach((frame) => {
      if (frame.type !== "video") return;

      const frameKey = `${project.id}:${frame.id}`;

      const element =
        frameElementRefs.current[frameKey];

      if (!element) return;

      const video = element.querySelector("video");

      if (!video) return;

      const framePosition =
        framePositions[frameKey] ?? {
          x: 0,
          y: 0,
        };

      const frameSize = frameSizes[frameKey];

      if (!frameSize) return;

      const worldX =
        projectPosition.x +
        PROJECT_PADDING +
        framePosition.x * projectScale;

      const worldY =
        projectPosition.y +
        PROJECT_PADDING +
        framePosition.y * projectScale;

      const screenX =
        cameraX + worldX * cameraScale;

      const screenY =
        cameraY + worldY * cameraScale;

      const screenWidth =
        frameSize.width *
        projectScale *
        cameraScale;

      const screenHeight =
        frameSize.height *
        projectScale *
        cameraScale;

      const margin = 300;

      const isNearViewport =
        screenX < rect.width + margin &&
        screenX + screenWidth > -margin &&
        screenY < rect.height + margin &&
        screenY + screenHeight > -margin;

      if (isNearViewport) {
        if (video.paused) {
          video.play().catch(() => {});
        }
      } else {
        if (!video.paused) {
          video.pause();
        }
      }
    });
  });
};



// --------------------------------------------------
// CAMERA TRANSFORM
// --------------------------------------------------

const updateProjectHeaders = () => {
  const viewport = viewportRef.current;
  if (!viewport) return;

  const viewportRect = viewport.getBoundingClientRect();
  const cameraScale = camera.current.scale;

  projectsRef.current.forEach((project) => {
    const header = projectHeaderRefs.current[project.id];
    const boundary = projectBoundaryRefs.current[project.id];

    if (!header || !boundary) return;

    const boundaryRect = boundary.getBoundingClientRect();
    const gap = 8 * cameraScale;

    const x = boundaryRect.left - viewportRect.left;
    const y =
      boundaryRect.top -
      viewportRect.top -
      gap -
      header.offsetHeight;

    header.style.width = `${boundaryRect.width}px`;

    const width = boundaryRect.width;
    const mode =
      width < 180 ? "arrow" :
      width < 260 ? "short" :
      "full";

    setProjectHeaderModes((current) => {
      if (current[project.id] === mode) return current;
      return { ...current, [project.id]: mode };
    });

    header.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  });
};

const updateScreenSpaceLabels = () => {
  const viewport = viewportRef.current;
  if (!viewport) return;

  const viewportRect = viewport.getBoundingClientRect();
  const cameraScale = camera.current.scale;

  projectsRef.current.forEach((project) => {
    project.frames.forEach((frame) => {
      const frameKey = `${project.id}:${frame.id}`;
      const frameElement = frameElementRefs.current[frameKey];
      const label = frameLabelRefs.current[frameKey];

      if (!frameElement || !label) return;

      const frameRect = frameElement.getBoundingClientRect();
      const gap = 8 * cameraScale;

      const x = frameRect.left - viewportRect.left;
      const y =
        frameRect.top -
        viewportRect.top -
        gap -
        label.offsetHeight;

      label.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
  });

  updateVideoPlayback();
};


const applyTransform = (updateOverlays = true) => {
  const canvas = canvasRef.current;
  if (!canvas) return;

  const { x, y, scale } = camera.current;
    canvas.style.setProperty(
  "--project-padding",
  `${Math.min(24, Math.max(12, PROJECT_PADDING / scale))}px`
);

  canvas.style.transform =
    `translate3d(${x}px, ${y}px, 0) scale(${scale})`;

  if (updateOverlays) {
    updateProjectHeaders();
    updateScreenSpaceLabels();
    lastOverlayUpdateRef.current = performance.now();
  }
};

const animateCamera = () => {
  const current = camera.current;
  const target = targetCamera.current;

  const ease = 0.08;

  current.x += (target.x - current.x) * ease;
  current.y += (target.y - current.y) * ease;
  current.scale += (target.scale - current.scale) * ease;

  if (
    Math.abs(target.x - current.x) < 0.01 &&
    Math.abs(target.y - current.y) < 0.01 &&
    Math.abs(target.scale - current.scale) < 0.0001
  ) {
    current.x = target.x;
    current.y = target.y;
    current.scale = target.scale;
  }

  // Update the canvas transform every animation frame.
  applyTransform(false);

  // Keep project headers tracking the camera smoothly.
updateProjectHeaders();

  // Update labels and video visibility at approximately 30fps.
  const now = performance.now();

  if (now - lastOverlayUpdateRef.current >= 33) {
    updateScreenSpaceLabels();
    lastOverlayUpdateRef.current = now;
  }

  animationFrame.current =
    requestAnimationFrame(animateCamera);
};

useEffect(() => {
  animationFrame.current =
    requestAnimationFrame(
      animateCamera
    );

  return () => {
    if (
      animationFrame.current !==
      null
    ) {
      cancelAnimationFrame(
        animationFrame.current
      );
    }
  };
}, []);


  // --------------------------------------------------
// CANVAS PAN + MOBILE PINCH ZOOM
// --------------------------------------------------

const getPointerDistance = (
  a: { x: number; y: number },
  b: { x: number; y: number }
) => {
  return Math.hypot(
    b.x - a.x,
    b.y - a.y
  );
};

const getPointerMidpoint = (
  a: { x: number; y: number },
  b: { x: number; y: number }
) => {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  };
};

const handlePointerDown = (
  e: PointerEvent<HTMLDivElement>
) => {
  if (e.button !== 0) return;

  const viewport =
    viewportRef.current;

  if (!viewport) return;

  // Track this pointer
  activePointers.current.set(
    e.pointerId,
    {
      x: e.clientX,
      y: e.clientY,
    }
  );

  const pointers =
    Array.from(
      activePointers.current.values()
    );

  // ------------------------------------------------
  // TWO FINGER PINCH START
  // ------------------------------------------------

  if (
    e.pointerType === "touch" &&
    pointers.length === 2
  ) {
    setDragging(false);

    const [a, b] = pointers;

    const distance =
      getPointerDistance(a, b);

    const midpoint =
      getPointerMidpoint(a, b);

    const currentScale =
      targetCamera.current.scale;

    const worldX =
      (midpoint.x -
        targetCamera.current.x) /
      currentScale;

    const worldY =
      (midpoint.y -
        targetCamera.current.y) /
      currentScale;

    pinchStart.current = {
      distance,
      scale: currentScale,
      midpointX: midpoint.x,
      midpointY: midpoint.y,
      worldX,
      worldY,
    };



    return;
  }

  // ------------------------------------------------
  // FIRST POINTER / NORMAL PAN
  // ------------------------------------------------

  if (pointers.length === 1) {
    setDragging(true);

    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
    };

    cameraStart.current = {
      x:
        targetCamera.current.x,

      y:
        targetCamera.current.y,
    };

    viewport.setPointerCapture(
      e.pointerId
    );
  }
};

const handlePointerMove = (
  e: PointerEvent<HTMLDivElement>
) => {
  if (
    !activePointers.current.has(
      e.pointerId
    )
  ) {
    return;
  }

  activePointers.current.set(
    e.pointerId,
    {
      x: e.clientX,
      y: e.clientY,
    }
  );

  const pointers =
    Array.from(
      activePointers.current.values()
    );

  // ------------------------------------------------
  // PINCH ZOOM
  // ------------------------------------------------

  if (
    e.pointerType === "touch" &&
    pointers.length >= 2 &&
    pinchStart.current
  ) {
    const [a, b] = pointers;

    const distance =
      getPointerDistance(a, b);

    const midpoint =
      getPointerMidpoint(a, b);

    const start =
      pinchStart.current;

    if (start.distance <= 0) {
      return;
    }

    const zoomRatio =
      distance / start.distance;

    const nextScale = Math.min(
      MAX_SCALE,
      Math.max(
        MIN_SCALE,
        start.scale * zoomRatio
      )
    );

    targetCamera.current.scale =
      nextScale;

    // Keep the original world point
    // underneath the pinch midpoint.
    targetCamera.current.x =
      midpoint.x -
      start.worldX * nextScale;

    targetCamera.current.y =
      midpoint.y -
      start.worldY * nextScale;

    return;
  }

  // ------------------------------------------------
  // NORMAL PAN
  // ------------------------------------------------

  if (
  pointers.length === 1 &&
  dragging
) {
  const deltaX =
    e.clientX - dragStart.current.x;

  const deltaY =
    e.clientY - dragStart.current.y;

  if (
  !onboardingPanTriggered.current &&
  Math.hypot(deltaX, deltaY) >= 5
) {
  onboardingPanTriggered.current = true;

  window.dispatchEvent(
    new Event("canvas-onboarding-pan")
  );
}

  targetCamera.current.x =
    cameraStart.current.x + deltaX;

  targetCamera.current.y =
    cameraStart.current.y + deltaY;
}
};

const handlePointerUp = (
  e: PointerEvent<HTMLDivElement>
) => {
  activePointers.current.delete(
    e.pointerId
  );

  const viewport =
    viewportRef.current;

  if (
    viewport &&
    viewport.hasPointerCapture(
      e.pointerId
    )
  ) {
    viewport.releasePointerCapture(
      e.pointerId
    );
  }

  const remaining =
    Array.from(
      activePointers.current.values()
    );

  // ------------------------------------------------
  // END PINCH
  // ------------------------------------------------

  if (
    remaining.length < 2
  ) {
    pinchStart.current = null;
  }

  // ------------------------------------------------
  // CONTINUE PAN WITH ONE
  // REMAINING FINGER
  // ------------------------------------------------

  if (
    e.pointerType === "touch" &&
    remaining.length === 1
  ) {
    const remainingPointer =
      remaining[0];

    dragStart.current = {
      x: remainingPointer.x,
      y: remainingPointer.y,
    };

    cameraStart.current = {
      x:
        targetCamera.current.x,

      y:
        targetCamera.current.y,
    };

    setDragging(true);

    return;
  }

  // ------------------------------------------------
  // COMPLETELY FINISHED
  // ------------------------------------------------

  if (
    remaining.length === 0
  ) {
    setDragging(false);
  }
};


 // --------------------------------------------------
  // PROJECT YEAR EDITING
  // --------------------------------------------------


  const handleProjectYearChange = (
  projectId: string,
  year: number
) => {
  setProjects((current) =>
    current.map((project) =>
      project.id === projectId
        ? { ...project, year }
        : project
    )
  );
};


    // --------------------------------------------------
  // PROJECT TITLE EDITING
  // --------------------------------------------------
const handleProjectTitleChange = (
  projectId: string,
  title: string
) => {
  setProjects((current) =>
    current.map((project) =>
      project.id === projectId
        ? {
            ...project,
            title,
          }
        : project
    )
  );
};



  const handleProjectResizePointerDown = (
  e: PointerEvent<HTMLDivElement>,
  projectId: string
) => {
  e.stopPropagation();

  const scale =
    projectScales[projectId] ?? 1;

  const project = projects.find(
    (item) => item.id === projectId
  );

  if (!project) return;

  const size = getProjectSize(
    project,
    frameSizes,
    framePositions
  );

  projectResize.current = {
    id: projectId,
    startX: e.clientX,
    startY: e.clientY,
    scale,
    width: size.width,
    height: size.height,
  };

  e.currentTarget.setPointerCapture(
    e.pointerId
  );
};

const handleProjectResizePointerMove = (
  e: PointerEvent<HTMLDivElement>
) => {
  const resize =
    projectResize.current;

  if (!resize) return;

  const cameraScale =
  camera.current.scale;

const dx =
  (e.clientX - resize.startX) /
  cameraScale;

const dy =
  (e.clientY - resize.startY) /
  cameraScale;

  const delta =
    Math.abs(dx) > Math.abs(dy)
      ? dx
      : dy;

  const scaleDelta =
    delta / resize.width;

  const nextScale = Math.max(
  0.25,
  Math.min(
    6,
    resize.scale + scaleDelta
  )
);

  setProjectScales(
    (current) => ({
      ...current,
      [resize.id]: nextScale,
    })
  );
};

const handleProjectResizePointerUp = (
  e: PointerEvent<HTMLDivElement>
) => {
  projectResize.current = null;

  if (
    e.currentTarget.hasPointerCapture(
      e.pointerId
    )
  ) {
    e.currentTarget.releasePointerCapture(
      e.pointerId
    );
  }
};


 // --------------------------------------------------
  // PROJECT CLASSIFICATIONS EDITING
  // --------------------------------------------------


const handleProjectClassificationsChange = (
  projectId: string,
  classifications: string[]
) => {
  setProjects((current) =>
    current.map((project) =>
      project.id === projectId
        ? {
            ...project,
            classifications,
          }
        : project
    )
  );
};


// --------------------------------------------------
// POPUPOVER
// --------------------------------------------------

const showEditPopover = (
  projectId: string
) => {
  if (!isAdmin) return;
  if (!unlockedProjects[projectId]) return;

  if (editPopoverCloseTimeout.current) {
    clearTimeout(
      editPopoverCloseTimeout.current
    );

    editPopoverCloseTimeout.current = null;
  }

  setHoveredEditProject(projectId);
  setEditingProject(projectId);
};

const hideEditPopover = () => {
  if (editPopoverCloseTimeout.current) {
    clearTimeout(
      editPopoverCloseTimeout.current
    );
  }

  editPopoverCloseTimeout.current =
    setTimeout(() => {
      setHoveredEditProject(null);
      setEditingProject(null);
    }, 120);
};

const keepEditPopoverOpen = () => {
  if (editPopoverCloseTimeout.current) {
    clearTimeout(
      editPopoverCloseTimeout.current
    );

    editPopoverCloseTimeout.current = null;
  }
};



const changeFrameLayer = (
  projectId: string,
  frameId: string,
  direction:
    | "front"
    | "back"
    | "forward"
    | "backward"
) => {
  if (!isAdmin) return;

  setProjects((current) =>
    current.map((project) => {
      if (project.id !== projectId) {
        return project;
      }

      const frames = [...project.frames];

      const orderedFrames = frames
        .map((frame, index) => ({
          frame,
          index,
          zIndex: frame.zIndex ?? index,
        }))
        .sort((a, b) => a.zIndex - b.zIndex);

      const currentIndex =
        orderedFrames.findIndex(
          (item) => item.frame.id === frameId
        );

      if (currentIndex === -1) {
        return project;
      }

      let targetIndex = currentIndex;

      if (direction === "front") {
        targetIndex = orderedFrames.length - 1;
      }

      if (direction === "back") {
        targetIndex = 0;
      }

      if (direction === "forward") {
        targetIndex = Math.min(
          currentIndex + 1,
          orderedFrames.length - 1
        );
      }

      if (direction === "backward") {
        targetIndex = Math.max(
          currentIndex - 1,
          0
        );
      }

      if (targetIndex !== currentIndex) {
        const [moved] =
          orderedFrames.splice(currentIndex, 1);

        orderedFrames.splice(
          targetIndex,
          0,
          moved
        );
      }

      return {
        ...project,
        frames: orderedFrames.map(
          (item, index) => ({
            ...item.frame,
            zIndex: index,
          })
        ),
      };
    })
  );
};

const deleteFrame = async (
  projectId: string,
  frameId: string
) => {
  if (!isAdmin) return;

  if (!unlockedProjects[projectId]) {
    return;
  }

  const project =
    projectsRef.current.find(
      (project) =>
        project.id === projectId
    );

  const frame =
    project?.frames.find(
      (frame) =>
        frame.id === frameId
    );

    console.log(
  "FRAME DELETE DATA:",
  {
    projectId,
    frameId,
    frameSrc: frame?.src,
    frameType: frame?.type,
  }
);

  if (!project || !frame) {
    return;
  }


  try {

    const response =
      await fetch(
        "/api/work/delete",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
  projectId,
  type: "frame",
  frameId: frame.id,
}),
        }
      );

    const result =
      await response.json();

    if (!response.ok) {
  console.error(
    "FRAME DELETE FAILED:",
    result
  );

  throw new Error(
    result.error ||
      "Failed to delete frame"
  );
}

    // Remove frame from project
    setProjects((current) =>
      current.map((project) =>
        project.id === projectId
          ? {
              ...project,
              frames:
                project.frames.filter(
                  (frame) =>
                    frame.id !== frameId
                ),
            }
          : project
      )
    );

    const frameKey =
      `${projectId}:${frameId}`;

    // Remove transient frame state
    setFramePositions((current) => {
      const next = {
        ...current,
      };

      delete next[frameKey];

      return next;
    });

    setFrameSizes((current) => {
      const next = {
        ...current,
      };

      delete next[frameKey];

      return next;
    });

    delete frameElementRefs.current[
      frameKey
    ];

    delete frameLabelRefs.current[
      frameKey
    ];

    if (
      editingFrameTitle ===
      frameKey
    ) {
      setEditingFrameTitle(null);
    }

    console.log(
      "FRAME DELETED:",
      frame.src
    );
  } catch (error) {
    console.error(
      "FRAME DELETE ERROR:",
      error
    );
  }
};

// --------------------------------------------------
// FRAME DRAGGING
// --------------------------------------------------

const handleFramePointerDown = (
  e: PointerEvent<HTMLDivElement>,
  projectId: string,
  frameId: string
) => {
  if (!unlockedProjects[projectId]) {
    return;
  }

  e.stopPropagation();

  const position =
    framePositions[
      `${projectId}:${frameId}`
    ];

  if (!position) return;

  frameDrag.current = {
    projectId,
    frameId,
    startX: e.clientX,
    startY: e.clientY,
    frameX: position.x,
    frameY: position.y,
  };

  e.currentTarget.setPointerCapture(
    e.pointerId
  );
};

const handleFramePointerMove = (
  e: PointerEvent<HTMLDivElement>
) => {
  const drag = frameDrag.current;

  if (!drag) return;

  const cameraScale =
    camera.current.scale;

  const projectScale =
    projectScales[drag.projectId] ?? 1;

  const scale =
    cameraScale * projectScale;

  const dx =
    (e.clientX - drag.startX) / scale;

  const dy =
    (e.clientY - drag.startY) / scale;

  const nextX = Math.max(
    0,
    drag.frameX + dx
  );

  const nextY = Math.max(
    0,
    drag.frameY + dy
  );

  setFramePositions((current) => ({
    ...current,
    [`${drag.projectId}:${drag.frameId}`]: {
      x: nextX,
      y: nextY,
    },
  }));
};

const handleFramePointerUp = (
  e: PointerEvent<HTMLDivElement>
) => {
  frameDrag.current = null;

  if (
    e.currentTarget.hasPointerCapture(
      e.pointerId
    )
  ) {
    e.currentTarget.releasePointerCapture(
      e.pointerId
    );
  }
};



  const createProject = async () => {
  if (!isAdmin) return;

  const title =
    newProjectTitle.trim();

  if (!title) return;

  const projectId =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  if (!projectId) {
  alert("Please enter a project title containing letters or numbers.");
  return;
}

  // ---------------------------------------------
  // CALCULATE POSITION BEFORE CREATING PROJECT
  // ---------------------------------------------

  const viewport =
    viewportRef.current;

  let projectPosition = {
    x: 0,
    y: 0,
  };

  if (viewport) {
    const rect =
      viewport.getBoundingClientRect();

    const viewportCenterX =
      rect.width / 2;

    const viewportCenterY =
      rect.height / 2;

    const scale =
      camera.current.scale;

    const worldCenterX =
      (viewportCenterX -
        camera.current.x) /
      scale;

    const worldCenterY =
      (viewportCenterY -
        camera.current.y) /
      scale;

    projectPosition = {
      x:
        worldCenterX - 150,

      y:
        worldCenterY - 100,
    };
  }

  console.log(
    "CREATING PROJECT:",
    {
      projectId,
      title,
      year: newProjectYear,
      classifications:
        newProjectClassifications,
      position:
        projectPosition,
    }
  );

  try {
    // ---------------------------------------------
    // CREATE PROJECT ON SERVER
    // ---------------------------------------------

    const response =
      await fetch(
        "/api/work/create",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
  projectId,
  title,
  year: newProjectYear,
  classifications:
    newProjectClassifications,
  position:
    projectPosition,
}),
        }
      );

    const result =
      await response.json();

    console.log(
      "CREATE RESPONSE:",
      {
        status:
          response.status,
        result,
      }
    );

    if (!response.ok) {
      throw new Error(
        result.error ||
          `Create failed with status ${response.status}`
      );
    }

    const createdProject =
      result.project;

    // ---------------------------------------------
    // USE VIEWPORT POSITION
    // ---------------------------------------------

    const project = {
      ...createdProject,

      position:
        projectPosition,
    };

    console.log(
      "PROJECT ADDED TO STATE:",
      project
    );

    // ---------------------------------------------
    // UPDATE ALL POSITION SOURCES
    // ---------------------------------------------

    projectPositionsRef.current = {
      ...projectPositionsRef.current,

      [project.id]:
        project.position,
    };

    physicsPositionsRef.current = {
      ...physicsPositionsRef.current,

      [project.id]:
        project.position,
    };

    // ---------------------------------------------
    // ADD PROJECT
    // ---------------------------------------------

    setProjects(
      (current) => [
        ...current,
        project,
      ]
    );

    setProjectPositions(
      (current) => ({
        ...current,

        [project.id]:
          project.position,
      })
    );

    setPhysicsPositions(
      (current) => ({
        ...current,

        [project.id]:
          project.position,
      })
    );

    setProjectScales(
      (current) => ({
        ...current,

        [project.id]:
          project.scale ?? 1,
      })
    );

    setProjectZIndexes(
      (current) => ({
        ...current,

        [project.id]:
          Math.max(
            0,
            ...Object.values(
              current
            )
          ) + 1,
      })
    );

    // ---------------------------------------------
    // RESET CREATE FORM
    // ---------------------------------------------

    setCreatingProject(false);

    setNewProjectTitle("");

    setNewProjectYear(
      new Date().getFullYear()
    );

    setNewProjectClassifications([
      "brand",
    ]);

    console.log(
      "PROJECT CREATED SUCCESSFULLY:",
      project
    );
  } catch (error) {
    console.error(
      "CREATE PROJECT ERROR:",
      error
    );
  }
};

  // --------------------------------------------------
  // FRAME RESIZING
  // --------------------------------------------------

  const handleFrameResizePointerDown = (
    e: PointerEvent<HTMLDivElement>,
    projectId: string,
    frameId: string
  ) => {
    if (
      !unlockedProjects[
        projectId
      ]
    ) {
      return;
    }

    e.stopPropagation();

    const size =
      frameSizes[
        `${projectId}:${frameId}`
      ];

    if (!size) return;

    frameResize.current = {
      projectId,
      frameId,
      startX: e.clientX,
      startY: e.clientY,
      width: size.width,
      height: size.height,
    };

    e.currentTarget.setPointerCapture(
      e.pointerId
    );
  };

  const handleFrameResizePointerMove = (
    e: PointerEvent<HTMLDivElement>
  ) => {
    const resize =
      frameResize.current;

    if (!resize) return;

    const cameraScale =
  camera.current.scale;

const projectScale =
  projectScales[
    resize.projectId
  ] ?? 1;

const scale =
  cameraScale *
  projectScale;

const dx =
  (e.clientX -
    resize.startX) /
  scale;

const dy =
  (e.clientY -
    resize.startY) /
  scale;

    const aspectRatio =
      resize.width /
      resize.height;

    const delta =
      Math.abs(dx) >
      Math.abs(dy)
        ? dx
        : dy * aspectRatio;

    const minWidth = 160;
    const minHeight = 120;

    const nextWidth =
      Math.max(
        minWidth,
        resize.width +
          delta
      );

    const nextHeight =
      Math.max(
        minHeight,
        nextWidth /
          aspectRatio
      );

    setFrameSizes(
      (current) => ({
        ...current,
        [`${resize.projectId}:${resize.frameId}`]:
          {
            width:
              nextWidth,

            height:
              nextHeight,
          },
      })
    );
  };

  const handleFrameResizePointerUp = (
    e: PointerEvent<HTMLDivElement>
  ) => {
    frameResize.current =
      null;

    if (
      e.currentTarget.hasPointerCapture(
        e.pointerId
      )
    ) {
      e.currentTarget.releasePointerCapture(
        e.pointerId
      );
    }
  };



  const handleFrameTitleChange = (
  projectId: string,
  frameId: string,
  title: string
) => {
  setProjects((current) =>
    current.map((project) => {
      if (project.id !== projectId) {
        return project;
      }

      return {
        ...project,
        frames: project.frames.map((frame) =>
          frame.id === frameId
            ? {
                ...frame,
                title,
              }
            : frame
        ),
      };
    })
  );
};



  // --------------------------------------------------
  // MOUSE WHEEL ZOOM
  // --------------------------------------------------

  const handleWheel = (
  e: globalThis.WheelEvent
) => {
    e.preventDefault();

    const viewport =
      viewportRef.current;

    if (!viewport) return;

    const rect =
      viewport.getBoundingClientRect();

    const mouseX =
      e.clientX -
      rect.left;

    const mouseY =
      e.clientY -
      rect.top;

    const currentScale =
      targetCamera.current
        .scale;

    const zoomFactor = Math.exp(-e.deltaY * 0.0020);

    const nextScale =
      Math.min(
        MAX_SCALE,
        Math.max(
          MIN_SCALE,
          currentScale *
            zoomFactor
        )
      );

    if (
      nextScale ===
      currentScale
    ) {
      return;
    }

    window.dispatchEvent(
  new Event("canvas-onboarding-zoom")
);

    const canvasX =
      (mouseX -
        targetCamera.current
          .x) /
      currentScale;

    const canvasY =
      (mouseY -
        targetCamera.current
          .y) /
      currentScale;

    targetCamera.current.x =
      mouseX -
      canvasX *
        nextScale;

    targetCamera.current.y =
      mouseY -
      canvasY *
        nextScale;

    targetCamera.current.scale =
      nextScale;
  };


  useEffect(() => {
  onboardingPanTriggered.current = false;
}, []);


// --------------------------------------------------
// MOUSE WHEEL EVENT LISTENER
// --------------------------------------------------

useEffect(() => {
  const viewport =
    viewportRef.current;

  if (!viewport) return;

  const wheelHandler:
    EventListener = (event) => {
      handleWheel(
        event as globalThis.WheelEvent
      );
    };

  viewport.addEventListener(
    "wheel",
    wheelHandler,
    { passive: false }
  );

  return () => {
    viewport.removeEventListener(
      "wheel",
      wheelHandler
    );
  };
}, []);

  // --------------------------------------------------
  // BUTTON ZOOM
  // --------------------------------------------------

  const zoom = (
    amount: number
  ) => {
    const viewport =
      viewportRef.current;

    if (!viewport) return;

    const rect =
      viewport.getBoundingClientRect();

    const anchorX =
      rect.width / 2;

    const anchorY =
      rect.height / 2;

    const currentScale =
      targetCamera.current
        .scale;

    const nextScale =
      Math.min(
        MAX_SCALE,
        Math.max(
          MIN_SCALE,
          currentScale +
            amount
        )
      );

    if (
      nextScale ===
      currentScale
    ) {
      return;
    }

    const canvasX =
      (anchorX -
        targetCamera.current
          .x) /
      currentScale;

    const canvasY =
      (anchorY -
        targetCamera.current
          .y) /
      currentScale;

    targetCamera.current.x =
      anchorX -
      canvasX *
        nextScale;

    targetCamera.current.y =
      anchorY -
      canvasY *
        nextScale;

    targetCamera.current.scale =
      nextScale;
  };

  // --------------------------------------------------
  // RESET CAMERA
  // --------------------------------------------------

  const resetView = () => {
  attractionPoint.current = null;
  inactiveTargets.current = {};
  focalProjectId.current = null;

  activeTargets.current = Object.fromEntries(
    projects.map((project) => [
      project.id,
      projectPositionsRef.current[project.id] ??
        project.position,
    ])
  );

  setActiveClassification(null);

  // Mobile: fit the actual project composition
  if (
    typeof window !== "undefined" &&
    window.innerWidth < 768
  ) {
    requestAnimationFrame(() => {
      fitProjectsToMobileViewport();
    });

    return;
  }

  // Desktop: preserve existing behavior
  targetCamera.current = {
    ...INITIAL_CAMERA,
  };
};


const fitProjectsToMobileViewport = () => {
  const viewport = viewportRef.current;

  if (!viewport || projectsRef.current.length === 0) {
    return;
  }

  const projects = projectsRef.current;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  projects.forEach((project) => {
    const position =
      projectPositionsRef.current[project.id] ??
      project.position;

    const size = getProjectSize(
      project,
      frameSizes,
      framePositions
    );

    const scale =
      projectScalesRef.current[project.id] ?? 1;

    const width =
      size.width * scale;

    const height =
      size.height * scale;

    minX = Math.min(minX, position.x);
    minY = Math.min(minY, position.y);

    maxX = Math.max(
      maxX,
      position.x + width
    );

    maxY = Math.max(
      maxY,
      position.y + height
    );
  });


  if (
    !Number.isFinite(minX) ||
    !Number.isFinite(minY) ||
    !Number.isFinite(maxX) ||
    !Number.isFinite(maxY)
  ) {
    return;
  }

  const viewportWidth =
    viewport.clientWidth;

  const viewportHeight =
    viewport.clientHeight;

  const boundsWidth =
    maxX - minX;

  const boundsHeight =
    maxY - minY;

  const padding = 40;

  const scaleX =
    (viewportWidth - padding * 2) /
    boundsWidth;

  const scaleY =
    (viewportHeight - padding * 2) /
    boundsHeight;

  const scale = Math.min(
    MAX_SCALE,
    Math.max(
      MIN_SCALE,
      Math.min(scaleX, scaleY)
    )
  );

  const boundsCenterX =
    minX + boundsWidth / 2;

  const boundsCenterY =
    minY + boundsHeight / 2;

  targetCamera.current = {
    scale,
    x:
      viewportWidth / 2 -
      boundsCenterX * scale,
    y:
      viewportHeight / 2 -
      boundsCenterY * scale,
  };

  camera.current = {
    ...targetCamera.current,
  };


  applyTransform();
};



  // --------------------------------------------------
  // CATEGORY NAVIGATION
  // --------------------------------------------------

  const goToSection = (
    section: (typeof sections)[number]
  ) => {
    const viewport =
  viewportRef.current;

if (!viewport) return;

const rect =
  viewport.getBoundingClientRect();

  const activeProjects =
      projects.filter(
        (project) =>
          project.classifications.includes(
            section.id
          )
      );

    if (
      activeProjects.length ===
      0
    ) {
      return;
    }

// ------------------------------------------------
// RESET VIEWPORT ZOOM SMOOTHLY
// ------------------------------------------------

const currentScale =
  targetCamera.current.scale;

const currentAnchorX =
  (rect.width / 2 -
    targetCamera.current.x) /
  currentScale;

const currentAnchorY =
  (rect.height / 2 -
    targetCamera.current.y) /
  currentScale;

const targetScale =
  INITIAL_CAMERA.scale;

targetCamera.current = {
  ...targetCamera.current,

  x:
    rect.width / 2 -
    currentAnchorX *
      targetScale,

  y:
    rect.height / 2 -
    currentAnchorY *
      targetScale,

  scale: targetScale,
};

const anchorX =
  currentAnchorX;

const anchorY =
  currentAnchorY;



    // ------------------------------------------------
    // FIND FOCAL PROJECT
    // ------------------------------------------------

    let focalProject =
      activeProjects[0];

    let closestDistance =
      Infinity;

    activeProjects.forEach(
      (project) => {
        const position =
          physicsPositions[
            project.id
          ] ??
          projectPositions[
            project.id
          ] ??
          project.position;

        const size =
  getScaledProjectSize(
    project,
    frameSizes,
    framePositions,
    projectScales
  );

        const centerX =
          position.x +
          size.width / 2;

        const centerY =
          position.y +
          size.height / 2;

        const distance =
          Math.hypot(
            centerX -
              anchorX,
            centerY -
              anchorY
          );

        if (
          distance <
          closestDistance
        ) {
          closestDistance =
            distance;

          focalProject =
            project;
        }
      }
    );

    // ------------------------------------------------
    // BUILD COLLAGE
    // ------------------------------------------------

    const layout =
      buildCollageLayout(
        activeProjects,
        focalProject.id,
        anchorX,
        anchorY,
        frameSizes,
        framePositions,
        projectScales
      );

    /*
     * Immediately resolve the freshly-created
     * layout as well.
     */
    activeTargets.current =
  resolveActiveCollisions(
    activeProjects,
    layout,
    focalProject.id,
    projectScales
  );

    focalProjectId.current =
      focalProject.id;

    // ------------------------------------------------
    // ACTIVE COMPOSITION BOUNDS
    // ------------------------------------------------

    const activeEntries =
      activeProjects.map(
        (project) => {
          const position =
            activeTargets.current[
              project.id
            ];

          const size =
  getScaledProjectSize(
    project,
    frameSizes,
    framePositions,
    projectScales
  );

          return {
            project,
            position,
            size,
          };
        }
      );

    const compositionLeft =
      Math.min(
        ...activeEntries.map(
          ({
            position,
          }) =>
            position.x
        )
      );

    const compositionRight =
      Math.max(
        ...activeEntries.map(
          ({
            position,
            size,
          }) =>
            position.x +
            size.width
        )
      );

    const compositionTop =
      Math.min(
        ...activeEntries.map(
          ({
            position,
          }) =>
            position.y
        )
      );

    const compositionBottom =
      Math.max(
        ...activeEntries.map(
          ({
            position,
            size,
          }) =>
            position.y +
            size.height
        )
      );

    const compositionCenterX =
      (compositionLeft +
        compositionRight) /
      2;

    const compositionCenterY =
      (compositionTop +
        compositionBottom) /
      2;

    // ------------------------------------------------
    // MOVE INACTIVE PROJECTS AWAY
    // ------------------------------------------------

    const nextInactiveTargets:
      Record<
        string,
        { x: number; y: number }
      > = {};

    const inactiveProjects =
      projects.filter(
        (project) =>
          !project.classifications.includes(
            section.id
          )
      );

    const inactiveGap = 300;

    const compositionBounds =
      {
        left:
          compositionLeft -
          inactiveGap,

        right:
          compositionRight +
          inactiveGap,

        top:
          compositionTop -
          inactiveGap,

        bottom:
          compositionBottom +
          inactiveGap,
      };

    // ------------------------------------------------
    // CHECK OVERLAP
    // ------------------------------------------------

    const overlapsTarget = (
      x: number,
      y: number,
      width: number,
      height: number
    ) => {
      // Active projects
      for (
        const project of
        activeProjects
      ) {
        const position =
          activeTargets.current[
            project.id
          ];

        if (!position) {
          continue;
        }

        const size =
  getScaledProjectSize(
    project,
    frameSizes,
    framePositions,
    projectScales
  );
        if (
          x <
            position.x +
              size.width +
              inactiveGap &&
          x +
            width +
            inactiveGap >
            position.x &&
          y <
            position.y +
              size.height +
              inactiveGap &&
          y +
            height +
            inactiveGap >
            position.y
        ) {
          return true;
        }
      }

      // Inactive projects already placed
      for (
        const project of
        inactiveProjects
      ) {
        const position =
          nextInactiveTargets[
            project.id
          ];

        if (!position) {
          continue;
        }

        const size =
  getScaledProjectSize(
    project,
    frameSizes,
    framePositions,
    projectScales
  );

        if (
          x <
            position.x +
              size.width +
              inactiveGap &&
          x +
            width +
            inactiveGap >
            position.x &&
          y <
            position.y +
              size.height +
              inactiveGap &&
          y +
            height +
            inactiveGap >
            position.y
        ) {
          return true;
        }
      }

      return false;
    };

    // ------------------------------------------------
    // PLACE INACTIVE PROJECTS
    // ------------------------------------------------

    inactiveProjects.forEach(
      (project) => {
        const current =
          physicsPositions[
            project.id
          ] ??
          projectPositions[
            project.id
          ] ??
          project.position;

        const size =
  getScaledProjectSize(
    project,
    frameSizes,
    framePositions,
    projectScales
  );

        const centerX =
          current.x +
          size.width / 2;

        const centerY =
          current.y +
          size.height / 2;

        const insideComposition =
          centerX >
            compositionBounds.left &&
          centerX <
            compositionBounds.right &&
          centerY >
            compositionBounds.top &&
          centerY <
            compositionBounds.bottom;

        // Already safely outside
        if (
          !insideComposition
        ) {
          nextInactiveTargets[
            project.id
          ] = current;

          return;
        }

        // Direction away from composition
        let dx =
          centerX -
          compositionCenterX;

        let dy =
          centerY -
          compositionCenterY;

        if (
          Math.abs(dx) < 1 &&
          Math.abs(dy) < 1
        ) {
          dx = 1;
          dy = 0;
        }

        const distance =
          Math.hypot(
            dx,
            dy
          );

        dx /= distance;
        dy /= distance;

        let targetX =
          current.x;

        let targetY =
          current.y;

        let attempts = 0;

        while (
          attempts < 100 &&
          targetX <
            compositionBounds.right &&
          targetX +
            size.width >
            compositionBounds.left &&
          targetY <
            compositionBounds.bottom &&
          targetY +
            size.height >
            compositionBounds.top
        ) {
          targetX +=
            dx * 180;

          targetY +=
            dy * 180;

          attempts++;
        }

        // Avoid other projects
        attempts = 0;

        while (
          overlapsTarget(
            targetX,
            targetY,
            size.width,
            size.height
          ) &&
          attempts < 100
        ) {
          targetX +=
            dx * 180;

          targetY +=
            dy * 180;

          attempts++;
        }

        nextInactiveTargets[
          project.id
        ] = {
          x: targetX,
          y: targetY,
        };
      }
    );

    inactiveTargets.current =
      nextInactiveTargets;

    attractionPoint.current = {
      x: anchorX,
      y: anchorY,
    };

    setActiveClassification(
      section.id
    );
  };


  // --------------------------------------------------
  // PROJECT DRAGGING
  // --------------------------------------------------


  const bringProjectToFront = (
  projectId: string
) => {
  const currentZIndexes =
    projectZIndexesRef.current;

  const highestZIndex =
    Math.max(
      0,
      ...Object.values(currentZIndexes)
    );

  const nextZIndex =
    highestZIndex + 1;

  setProjectZIndexes((current) => ({
    ...current,
    [projectId]: nextZIndex,
  }));
};


  const handleProjectPointerDown =
    (
      e: PointerEvent<HTMLDivElement>,
      projectId: string
    ) => {

      if (!isAdmin) {
  return;
}
      // Active projects are locked.
      // Let the canvas receive the pointer
      // so it can pan.
      if (
        activeClassification &&
        projects.find(
          (project) =>
            project.id ===
              projectId &&
            project.classifications.includes(
              activeClassification
            )
        )
      ) {
        return;
      }



      e.stopPropagation();

      bringProjectToFront(projectId);

      const project =
        physicsPositions[
          projectId
        ] ??
        projectPositions[
          projectId
        ];

      if (!project) return;

      // Stop automatic movement
      delete activeTargets
        .current[projectId];

      delete inactiveTargets
        .current[projectId];

      projectDrag.current = {
        id: projectId,
        startX: e.clientX,
        startY: e.clientY,
        projectX: project.x,
        projectY: project.y,
      };

      e.currentTarget.dataset.cursorState = 'drag';

      e.currentTarget.setPointerCapture(
        e.pointerId
      );
    };



  const handleProjectPointerMove =
  (
    e: PointerEvent<HTMLDivElement>
  ) => {
    const drag =
      projectDrag.current;

    if (!drag) return;

    const scale =
      camera.current.scale;

    const dx =
      (e.clientX -
        drag.startX) /
      scale;

    const dy =
      (e.clientY -
        drag.startY) /
      scale;

    const nextPosition = {
      x:
        drag.projectX +
        dx,

      y:
        drag.projectY +
        dy,
    };

    // Keep the live ref in sync immediately.
    projectPositionsRef.current = {
      ...projectPositionsRef.current,
      [drag.id]:
        nextPosition,
    };

    // Keep physics position in sync too.
    physicsPositionsRef.current = {
      ...physicsPositionsRef.current,
      [drag.id]:
        nextPosition,
    };

    setPhysicsPositions(
      (current) => ({
        ...current,
        [drag.id]:
          nextPosition,
      })
    );

    setProjectPositions(
      (current) => ({
        ...current,
        [drag.id]:
          nextPosition,
      })
    );
  };

  const handleProjectPointerUp =
    (
      e: PointerEvent<HTMLDivElement>
    ) => {
      projectDrag.current =
        null;

        delete e.currentTarget.dataset.cursorState;

      if (
        e.currentTarget.hasPointerCapture(
          e.pointerId
        )
      ) {
        e.currentTarget.releasePointerCapture(
          e.pointerId
        );
      }
    };

  // --------------------------------------------------
  // FRAME INTRINSIC SIZING
  // --------------------------------------------------

  const handleImageLoad = async (
  projectId: string,
  frameId: string,
  image: HTMLImageElement
) => {
  const key = `${projectId}:${frameId}`;

  // Wait until the image is fully decoded
  // before allowing the browser to render it.
  try {
    await image.decode();
  } catch {
    // Ignore decode errors.
  }

  // If this frame already has a saved size,
  // do not overwrite it with intrinsic sizing.
  if (frameSizes[key]) {
    return;
  }

  const naturalWidth =
    image.naturalWidth;

  const naturalHeight =
    image.naturalHeight;

  if (
    !naturalWidth ||
    !naturalHeight
  ) {
    return;
  }

  const maxWidth = 600;
  const maxHeight = 500;

  const scale = Math.min(
    maxWidth / naturalWidth,
    maxHeight / naturalHeight,
    1
  );

  setFrameSizes((current) => {
    // Protect against the image load
    // racing with a saved size.
    if (current[key]) {
      return current;
    }

    return {
      ...current,
      [key]: {
        width:
          naturalWidth * scale,
        height:
          naturalHeight * scale,
      },
    };
  });
};

  const handleVideoMetadata = (
  projectId: string,
  frameId: string,
  video: HTMLVideoElement
) => {
  const key = `${projectId}:${frameId}`;

  // If this frame already has a saved size,
  // do not overwrite it with intrinsic sizing.
  if (frameSizes[key]) {
    return;
  }

  const naturalWidth =
    video.videoWidth;

  const naturalHeight =
    video.videoHeight;

  if (
    !naturalWidth ||
    !naturalHeight
  ) {
    return;
  }

  const maxWidth = 600;
  const maxHeight = 500;

  const scale = Math.min(
    maxWidth / naturalWidth,
    maxHeight / naturalHeight,
    1
  );

  setFrameSizes(
    (current) => {
      if (current[key]) {
        return current;
      }

      return {
        ...current,
        [key]: {
          width:
            naturalWidth * scale,
          height:
            naturalHeight * scale,
        },
      };
    }
  );
};


  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <main className="fixed inset-0 overflow-hidden bg-[#f7f7f5] text-[#111] dark:bg-zinc-950 dark:text-white">

      {showMobileRecommendation && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 px-5 py-8 backdrop-blur-sm">
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-recommendation-title"
      className="w-full max-w-sm rounded-2xl border border-black/10 bg-[#f7f7f5] p-6 text-[#111] shadow-2xl dark:border-white/10 dark:bg-zinc-900 dark:text-white"
    >
      <p className="mb-3 text-[10px] uppercase tracking-[0.18em] text-black/45 dark:text-white/45">
        Portfolio experience
      </p>

      <h2
        id="mobile-recommendation-title"
        className="text-2xl font-medium tracking-tight"
      >
        A better experience on a bigger screen.
      </h2>

      <p className="mt-3 text-sm leading-6 text-black/60 dark:text-white/60">
        This portfolio is designed as an interactive canvas. Explore it on a
        computer for the full experience.
      </p>

      <button
        type="button"
        onClick={() => setShowMobileRecommendation(false)}
        className="mt-6 w-full rounded-full bg-black px-5 py-3 text-xs font-medium uppercase tracking-[0.12em] text-white transition-opacity hover:opacity-80 dark:bg-white dark:text-black"
      >
        Continue on mobile
      </button>
    </div>
  </div>
)}

      {/* HEADER */}

      <header className="pointer-events-none fixed left-0 right-0 top-0 z-50 flex items-start justify-between p-4 sm:p-6">

  {/* BACK HOME */}

  <Link
    href="/"
    data-cursor-target="home"
    className="pointer-events-auto flex items-center gap-2.5 transition-opacity hover:opacity-50"
  >
    <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-black/15 text-[11px] font-medium tracking-[-0.05em] dark:border-white/15 sm:h-8 sm:w-8 sm:text-[12px]">
      /
    </span>

    <span className="flex flex-col leading-none">
      <span className="text-[7px] uppercase tracking-[0.14em] text-black/40 dark:text-white/40 sm:text-[8px]">
        Back to
      </span>

      <span className="mt-1 text-[12px] font-medium sm:text-sm">
        MATHEW YAMIN
      </span>
    </span>
  </Link>


  {/* DESKTOP NAV */}

  <nav className="pointer-events-auto hidden items-center gap-5 rounded-full bg-white/80 px-5 py-3 text-xs backdrop-blur-md dark:bg-zinc-900/80 md:flex">

    <button
      onClick={resetView}
      data-cursor-target="allWork"
      className="transition-opacity hover:opacity-50"
    >
      ALL WORK
    </button>

    {sections.map((section) => (
      <button
        key={section.id}
        data-cursor-target="section"
        onClick={() => goToSection(section)}
        className="transition-opacity hover:opacity-50"
      >
        {section.label.toUpperCase()}
      </button>
    ))}

    {isAdmin && (
      <>
        <div className="h-4 w-px bg-black/10 dark:bg-white/10" />

        <button
          type="button"
          onClick={() => {
            setCreatingProject(true);
          }}
          data-cursor-target="newProject"
          className="transition-opacity hover:opacity-50"
        >
          NEW PROJECT
        </button>

        <button
          type="button"
          onClick={saveAllProjects}
          data-cursor-target="save"
          disabled={isSaving}
          className="transition-opacity hover:opacity-50 disabled:cursor-not-allowed disabled:opacity-30"
        >
          {isSaving ? "SAVING..." : "SAVE"}
        </button>
      </>
    )}

  </nav>


  {/* YEAR */}

  <div className="pointer-events-auto text-[10px] text-black/50 dark:text-white/50 sm:text-xs">
    2026
  </div>

</header>


{/* MOBILE EDITORIAL PORTFOLIO */}
<MobileWorkPage projects={projects} />


      {/* CANVAS VIEWPORT */}

      <div
        ref={
          viewportRef
        }

        className={`hidden h-full w-full select-none touch-none md:block ${
          dragging
            ? "cursor-grabbing"
            : "cursor-grab"
        }`}
        onPointerDown={
          handlePointerDown
        }
        onPointerMove={
          handlePointerMove
        }
        onPointerUp={
          handlePointerUp
        }
        onPointerCancel={
          handlePointerUp
        }
        data-cursor-target="canvas"

      >

        {/* CANVAS */}

        <div
  ref={canvasRef}
  className="absolute left-0 top-0"
  style={{
    transform:
      `translate(${INITIAL_CAMERA.x}px, ${INITIAL_CAMERA.y}px) scale(${INITIAL_CAMERA.scale})`,
    transformOrigin: "0 0",
  }}
>



          {/* PROJECTS */}

{projects.map((project) => {
  const position =
    physicsPositions[project.id] ??
    projectPositions[project.id] ??
    project.position;

  const projectSize = getProjectSize(
    project,
    frameSizes,
    framePositions
  );

  const projectWidth = projectSize.width;
  const projectHeight = projectSize.height;

  const projectScale =
    projectScales[project.id] ?? 1;

    const contentWidth =
  Math.max(
    0,
    projectWidth - PROJECT_PADDING * 2
  );

const contentHeight =
  Math.max(
    0,
    projectHeight - PROJECT_PADDING * 2
  );

const renderedProjectWidth =
  contentWidth * projectScale +
  PROJECT_PADDING * 2;

const renderedProjectHeight =
  contentHeight * projectScale +
  PROJECT_PADDING * 2;


  return (
    <div
      key={project.id}
      ref={(element) => {
        projectElementRefs.current[project.id] =
          element;
      }}
      className="absolute cursor-grab active:cursor-grabbing overflow-visible"
      style={{
        left: position.x,
        top: position.y,
width: `calc(${contentWidth * projectScale}px + var(--project-padding) + var(--project-padding))`,
height: `calc(${contentHeight * projectScale}px + var(--project-padding) + var(--project-padding))`,
        zIndex:
          projectZIndexes[project.id] ?? 0,
          contentVisibility:
  hoveredProjectId === project.id ||
  unlockedProjects[project.id]
    ? "visible"
    : "auto",
containIntrinsicSize: `${renderedProjectWidth}px ${renderedProjectHeight}px`,

filter:
  activeClassification &&
  !project.classifications.includes(activeClassification)
    ? "blur(8px) blur(var(--canvas-focus-blur, 0px))"
    : "blur(var(--canvas-focus-blur, 0px))",
opacity:
  activeClassification &&
  !project.classifications.includes(activeClassification)
    ? 0.45
    : 1,
      }}

      onPointerDown={(e) =>
        handleProjectPointerDown(
          e,
          project.id
        )
      }
      onPointerMove={
        handleProjectPointerMove
      }
      onPointerUp={
        handleProjectPointerUp
      }
      onPointerCancel={
        handleProjectPointerUp
      }
            onPointerEnter={() => {
        setHoveredProjectId(project.id);
      }}
      onPointerLeave={() => {
        setHoveredProjectId(null);
      }}

      onDragEnter={(e) => {
        if (!isAdmin || uploadingFrameMedia) return;
        if (!Array.from(e.dataTransfer.types).includes("Files")) return;

        e.preventDefault();
        e.stopPropagation();
        setDraggingThumbnailProjectId(project.id);
      }}

      onDragOver={(e) => {
        if (!isAdmin || uploadingFrameMedia) return;
        if (!Array.from(e.dataTransfer.types).includes("Files")) return;

        e.preventDefault();
        e.stopPropagation();
        e.dataTransfer.dropEffect = "copy";
        setDraggingThumbnailProjectId(project.id);
      }}

      onDragLeave={(e) => {
        if (
          e.relatedTarget instanceof Node &&
          e.currentTarget.contains(e.relatedTarget)
        ) {
          return;
        }

        setDraggingThumbnailProjectId(null);
      }}

      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();

        setDraggingThumbnailProjectId(null);

        if (!isAdmin || uploadingFrameMedia) return;

        const file = e.dataTransfer.files?.[0];

        if (!file) return;

        if (
          !file.type.startsWith("image/") &&
          !file.type.startsWith("video/")
        ) {
          console.warn("Please drop an image or video file.");
          return;
        }

        const input = frameFileInputRef.current;

        if (!input) return;

        const transfer = new DataTransfer();
        transfer.items.add(file);

        input.value = "";
        input.files = transfer.files;

        pendingThumbnailDropProjectId.current = project.id;

        setSelectingFrameMedia(`thumbnail:${project.id}`);

        input.dispatchEvent(
          new Event("change", { bubbles: true })
        );
      }}

      data-cursor-target="project"
    >

     {/* PROJECT BOUNDARY */}

<div
  ref={(element) => {
    projectBoundaryRefs.current[
      project.id
    ] = element;
  }}
  className={`relative rounded-3xl border transition-colors ${
    unlockedProjects[project.id]
      ? "border-red-500"
      : "border-black/10 dark:border-white/10"
  } bg-white/60 dark:bg-zinc-900/60`}
  style={{
  width: "100%",
  height: "100%",
  borderRadius: Math.min(18, FRAME_RADIUS + 12),

  transform:
    hoveredProjectId === project.id
      ? "scale(1.012)"
      : "scale(1)",

  transformOrigin: "center center",

  transition: "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)",
}}
>

    {isAdmin && draggingThumbnailProjectId === project.id && (
    <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center rounded-3xl border-2 border-dashed border-blue-500 bg-blue-500/10 backdrop-blur-[2px]">
      <div className="rounded-full bg-white px-5 py-3 text-[10px] font-medium uppercase tracking-[0.16em] text-black shadow-lg dark:bg-zinc-900 dark:text-white">
        Drop to {project.thumbnail?.src ? "replace" : "add"} thumbnail
      </div>
    </div>
  )}

  <div
  style={{
  position: "absolute",
  left: "var(--project-padding)",
top: "var(--project-padding)",
  width: contentWidth,
  height: contentHeight,
  overflow: "hidden",
  transform: `scale(${projectScale})`,
  transformOrigin: "top left",
}}
>

          {/* PROJECT THUMBNAIL */}

{(() => {
  const thumbnail = getProjectThumbnail(project);

  if (!thumbnail?.src) {
    return (
      <div
        className="flex items-center justify-center rounded-lg border border-dashed border-black/10 text-xs text-black/30 dark:border-white/10 dark:text-white/30"
        style={{ width: 420, height: 300 }}
      >
        No thumbnail
      </div>
    );
  }

  const mediaStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  height: "100%",
  objectFit: "contain",
  borderRadius: FRAME_RADIUS / projectScale,
};

  if (thumbnail.type === "video") {
    return (
      <video
        data-canvas-thumbnail
        src={thumbnail.src}
        className="block h-auto"
        style={mediaStyle}
        muted
        loop
        playsInline
        preload="metadata"
      />
    );
  }

  return (
  <img
    data-canvas-thumbnail
    src={thumbnail.src}
      alt={`${project.title} thumbnail`}
      className="block h-auto"
      style={mediaStyle}
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  );
})()}
</div>
          {/* PROJECT RESIZE HANDLE */}

          {unlockedProjects[
            project.id
          ] && (
            <div
              className="absolute bottom-[-7px] right-[-7px] z-30 h-3.5 w-3.5 cursor-se-resize rounded-sm border border-black/20 dark:border-white/20 bg-white/95 dark:bg-zinc-800/95 shadow-sm"
              style={{
                touchAction: "none",
                transform:
  `scale(${
    1 /
    camera.current.scale
  })`,
                transformOrigin:
                  "center",
              }}
              onPointerDown={(e) => {
                e.stopPropagation();

                handleProjectResizePointerDown(
                  e,
                  project.id
                );
              }}
              onPointerMove={
                handleProjectResizePointerMove
              }
              onPointerUp={
                handleProjectResizePointerUp
              }
              onPointerCancel={
                handleProjectResizePointerUp
              }
              aria-label={`Resize ${project.title}`}
              data-cursor-target="resize"
            />
          )}

    </div>
    </div>
    );
    })}

    {/* CLOSE CANVAS */}
    </div>

    {/* SCREEN-SPACE LABELS */}
<div
  ref={screenLabelLayerRef}
  className="pointer-events-none absolute inset-0 z-40"
>



{/* NEW PROJECT */}

      {isAdmin && creatingProject && (
        <div
          className="pointer-events-auto absolute right-6 top-16 z-[1000] w-[220px] rounded-xl border border-black/10 bg-white p-3 shadow-xl dark:border-white/10 dark:bg-zinc-900"
          onPointerDown={(e) => {
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="mb-3 text-[8px] uppercase tracking-[0.14em] text-black/30 dark:text-white/30">
            New project
          </div>

          {/* TITLE */}
          <div className="mb-3">
            <label className="mb-1 block text-[7px] uppercase tracking-[0.12em] text-black/30 dark:text-white/30">
              Title
            </label>

            <input
              autoFocus
              value={newProjectTitle}
              onChange={(e) =>
                setNewProjectTitle(
                  e.target.value
                )
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  createProject();
                }

                if (e.key === "Escape") {
                  setCreatingProject(false);
                }
              }}
              className="w-full border-b border-black/10 bg-transparent px-0 py-1 text-[10px] uppercase tracking-[0.1em] text-black/70 outline-none dark:border-white/10 dark:text-white/70"
            />
          </div>

          {/* YEAR */}
          <div className="mb-4">
            <label className="mb-1 block text-[7px] uppercase tracking-[0.12em] text-black/30 dark:text-white/30">
              Year
            </label>

            <input
              type="number"
              value={newProjectYear}
              onChange={(e) => {
                const value =
                  Number.parseInt(
                    e.target.value,
                    10
                  );

                if (Number.isNaN(value)) {
                  return;
                }

                setNewProjectYear(value);
              }}
              className="w-full border-b border-black/10 bg-transparent px-0 py-1 text-[10px] text-black/70 outline-none dark:border-white/10 dark:text-white/70"
            />
          </div>

          {/* CLASSIFICATIONS */}
          <div>
            <label className="mb-2 block text-[7px] uppercase tracking-[0.12em] text-black/30 dark:text-white/30">
              Classifications
            </label>

            <div className="space-y-1">
              {CLASSIFICATIONS.map(
                (classification) => {
                  const selected =
                    newProjectClassifications.includes(
                      classification
                    );

                  return (
                    <label
                      key={classification}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1.5 text-[8px] uppercase tracking-[0.12em] text-black/60 hover:bg-black/5 dark:text-white/60 dark:hover:bg-white/5"
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={(e) => {
                          if (
                            e.target.checked
                          ) {
                            setNewProjectClassifications(
                              (current) => [
                                ...current,
                                classification,
                              ]
                            );

                            return;
                          }

                          if (
                            newProjectClassifications.length ===
                            1
                          ) {
                            return;
                          }

                          setNewProjectClassifications(
                            (current) =>
                              current.filter(
                                (item) =>
                                  item !==
                                  classification
                              )
                          );
                        }}
                      />

                      {classification}
                    </label>
                  );
                }
              )}
            </div>
          </div>

          {/* ACTIONS */}
          <div className="mt-3 flex items-center justify-between border-t border-black/10 pt-2 dark:border-white/10">
            <button
              type="button"
              onClick={() =>
                setCreatingProject(false)
              }
              className="text-[8px] uppercase tracking-[0.12em] text-black/30 hover:text-black/60 dark:text-white/30 dark:hover:text-white/60"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={createProject}
              disabled={
                !newProjectTitle.trim()
              }
              className="text-[8px] uppercase tracking-[0.12em] text-black/60 hover:text-black dark:text-white/60 dark:hover:text-white/60 disabled:cursor-not-allowed disabled:opacity-30"
            >
              Create
            </button>
          </div>
        </div>
      )}



  {/* PROJECT HEADERS */}
{projects.map((project) => (
  <div
  key={`header:${project.id}`}
  ref={(element) => {
    projectHeaderRefs.current[project.id] = element;
  }}
  className="pointer-events-auto absolute left-0 top-0 z-50"
  onMouseEnter={() => {
    setHoveredProjectHeaderId(project.id)
  }}
  onMouseLeave={() => {
    setHoveredProjectHeaderId(null)
  }}
>
    <div className="group flex min-w-0 items-center gap-1 sm:gap-2">

  {/* TITLE + CLASSIFICATIONS — FLEXIBLE */}
<div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2">

    {project.homepage?.featured && (
  <span
    aria-label="Selected project"
    className="shrink-0 text-[#C49A45] text-[clamp(13px,1.1vw,18px)] leading-none"
  >
    ✦
  </span>
)}

  {/* PROJECT TITLE — FLEXIBLE, SECOND PRIORITY */}
  <div
    className={`min-w-0 flex-[0_1_auto] overflow-hidden ${
      overflowingProjectTitles[project.id]
        ? "title-fade"
        : ""
    }`}
  >
    <div
      ref={(element) => {
        projectTitleRefs.current[project.id] =
          element;
      }}
      className="block min-w-0 w-full overflow-hidden whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.12em] text-black/70 dark:text-white/70 sm:text-[11px] sm:tracking-[0.14em]"
    >
      {project.title}
    </div>
  </div>

  {/* CLASSIFICATIONS — FLEXIBLE, FIRST TO SHRINK */}
  <div className="relative min-w-0 flex-1">
    <div
      className="flex min-w-0 items-center gap-2 overflow-hidden"
      style={{
        maskImage:
          "linear-gradient(to right, black 0%, black calc(100% - 24px), transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to right, black 0%, black calc(100% - 24px), transparent 100%)",
      }}
    >
      {project.classifications.map(
        (classification) => (
          <span
            key={classification}
            className="shrink-0 text-[7px] uppercase tracking-[0.1em] text-black/30 dark:text-white/30 sm:text-[8px] sm:tracking-[0.12em]"
          >
            {classification}
          </span>
        )
      )}
    </div>
  </div>

</div>

  {/* YEAR — FIXED, RIGHT ALIGNED */}
  <span className="ml-auto shrink-0 text-[8px] text-black/30 dark:text-white/30 sm:text-[9px]">
    {project.year}
  </span>

 {/* VIEW PROJECT */}
<Link
  href={`/work/${encodeURIComponent(project.id)}`}
  onPointerDown={(e) => e.stopPropagation()}
  onClick={(e) => e.stopPropagation()}
  className="ml-3 shrink-0 rounded-full bg-black px-2.5 py-1 text-[8px] uppercase tracking-[0.12em] text-white transition-opacity hover:opacity-70"
>
  {projectHeaderModes[project.id] === "arrow"
    ? "↗"
    : projectHeaderModes[project.id] === "short"
      ? "View ↗"
      : "View Project ↗"}
</Link>


  {/* EDIT + DELETE — FIXED, RIGHT ALIGNED */}
<div className="ml-2 flex shrink-0 items-center gap-1">
  {isAdmin && (
    <>
      {/* EDIT / LOCK */}
      <button
        type="button"
        onPointerDown={(e) =>
          e.stopPropagation()
        }
        onMouseEnter={() => {
          if (unlockedProjects[project.id]) {
            showEditPopover(project.id);
          }
        }}
        onMouseLeave={() => {
          hideEditPopover();
        }}
        onClick={(e) => {
          e.stopPropagation();

          if (unlockedProjects[project.id]) {
            toggleProjectLock(project.id);

            if (
              editingProject === project.id
            ) {
              setEditingProject(null);
              setHoveredEditProject(null);
            }

            return;
          }

          toggleProjectLock(project.id);

          setEditingProject(project.id);
          setHoveredEditProject(project.id);
        }}
        className={`rounded-full border px-2.5 py-1 text-[8px] uppercase tracking-[0.12em] transition-colors ${
          unlockedProjects[project.id]
            ? "border-red-500 bg-red-500 text-white hover:bg-red-600"
            : "border-black/10 bg-white/80 text-black/50 hover:border-red-500 hover:bg-red-500 hover:text-white dark:border-white/10 dark:bg-zinc-900/80 dark:text-white/50 dark:hover:border-red-500 dark:hover:bg-red-500 dark:hover:text-white"
        }`}
      >
        {unlockedProjects[project.id]
          ? "Lock"
          : "Edit"}
      </button>

    </>
  )}
</div>

</div>
{editingProject === project.id &&
  hoveredEditProject === project.id && (

  <div
  className="absolute left-full top-0 z-[999] ml-3 w-[220px] rounded-xl border border-black/10 bg-white p-3 shadow-xl dark:border-white/10 dark:bg-zinc-900"
  onMouseEnter={() => {
    keepEditPopoverOpen();
  }}
  onMouseLeave={() => {
    hideEditPopover();
  }}
  onPointerDown={(e) => {
    e.stopPropagation();
  }}
  onClick={(e) => {
    e.stopPropagation();
  }}
>

    <div className="mb-3 flex items-center justify-between">
  <div className="text-[8px] uppercase tracking-[0.14em] text-black/30 dark:text-white/30">
    Edit project
  </div>

  {/* DELETE PROJECT */}
  {unlockedProjects[project.id] && (
    <button
      type="button"
      onPointerDown={(e) =>
        e.stopPropagation()
      }
      onClick={(e) => {
        e.stopPropagation();
        deleteProject(project.id);
      }}
      className="rounded-full border border-black/10 bg-white/80 px-2.5 py-1 text-[8px] uppercase tracking-[0.12em] text-black/50 transition-colors hover:border-red-500 hover:bg-red-500 hover:text-white dark:border-white/10 dark:bg-zinc-900/80 dark:text-white/50 dark:hover:border-red-500 dark:hover:bg-red-500 dark:hover:text-white"
    >
      Delete
    </button>
  )}
</div>

    {/* TITLE */}
    <div className="mb-3">
      <label className="mb-1 block text-[7px] uppercase tracking-[0.12em] text-black/30 dark:text-white/30">
        Title
      </label>



      <input
        autoFocus
        value={project.title}
        onChange={(e) =>
          handleProjectTitleChange(
            project.id,
            e.target.value
          )
        }
        onPointerDown={(e) => {
          e.stopPropagation();
        }}
        className="w-full border-b border-black/10 bg-transparent px-0 py-1 text-[10px] uppercase tracking-[0.1em] text-black/70 outline-none dark:border-white/10 dark:text-white/70"
      />
    </div>

    {/* YEAR */}
    <div className="mb-4">
      <label className="mb-1 block text-[7px] uppercase tracking-[0.12em] text-black/30 dark:text-white/30">
        Year
      </label>

      <input
        type="number"
        value={project.year}
        onChange={(e) => {
          const value =
            Number.parseInt(
              e.target.value,
              10
            );

          if (Number.isNaN(value)) return;

          handleProjectYearChange(
            project.id,
            value
          );
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
        }}
        className="w-full border-b border-black/10 bg-transparent px-0 py-1 text-[10px] text-black/70 outline-none dark:border-white/10 dark:text-white/70"
      />
    </div>

    {/* CLASSIFICATIONS */}
    <div>
      <label className="mb-2 block text-[7px] uppercase tracking-[0.12em] text-black/30 dark:text-white/30">
        Classifications
      </label>

      <div className="space-y-1">
        {CLASSIFICATIONS.map(
          (classification) => {
            const selected =
              project.classifications.includes(
                classification
              );

            return (
              <label
                key={classification}
                className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1.5 text-[8px] uppercase tracking-[0.12em] text-black/60 hover:bg-black/5 dark:text-white/60 dark:hover:bg-white/5"
              >
                <input
                  type="checkbox"
                  checked={selected}
                  disabled={
                    selected &&
                    project.classifications.length ===
                      1
                  }
                  onChange={(e) => {
                    if (
                      !e.target.checked &&
                      project.classifications.length ===
                        1
                    ) {
                      return;
                    }

                    const next =
                      e.target.checked
                        ? [
                            ...project.classifications,
                            classification,
                          ]
                        : project.classifications.filter(
                            (item) =>
                              item !==
                              classification
                          );

                    handleProjectClassificationsChange(
                      project.id,
                      next
                    );
                  }}
                />

                {classification}
              </label>
            );
          }
        )}
      </div>
    </div>


{/* PROJECT THUMBNAIL */}

<button
  type="button"
  disabled={uploadingFrameMedia}
  onClick={(e) => {
    e.stopPropagation();

    setSelectingFrameMedia(
      `thumbnail:${project.id}`
    );

    frameFileInputRef.current?.click();
  }}
  className="mt-3 w-full rounded-md border border-black/10 px-3 py-2 text-left text-xs transition-opacity hover:opacity-60 disabled:opacity-50 dark:border-white/10"
>
  {project.thumbnail?.src
    ? "REPLACE THUMBNAIL"
    : "UPLOAD THUMBNAIL"}
</button>



{project.thumbnail?.src && (
  <button
    type="button"
    onClick={async (e) => {
      e.stopPropagation();

      const confirmed = window.confirm(
        "Remove this thumbnail and delete its stored media?"
      );

      if (!confirmed) return;

      try {
  const previousThumbnail = project.thumbnail;

  const updatedProject: Project = {
    ...project,
    thumbnail: undefined,
  };

  const updatedProjects = projectsRef.current.map((item) =>
    item.id === project.id ? updatedProject : item
  );

  projectsRef.current = updatedProjects;
  setProjects(updatedProjects);

  const saved = await saveProject(
    project.id,
    undefined,
    updatedProject
  );

  if (!saved) {
    // Restore the previous thumbnail in the UI if saving failed.
    const restoredProjects = projectsRef.current.map((item) =>
      item.id === project.id ? project : item
    );

    projectsRef.current = restoredProjects;
    setProjects(restoredProjects);

    throw new Error("Failed to save thumbnail removal.");
  }

  if (previousThumbnail?.storageKey) {
    const response = await fetch("/api/work/delete", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
  projectId: project.id,
  type: "thumbnail-asset",
  storageKey: previousThumbnail.storageKey,
}),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      console.error(
        "Thumbnail removed from project, but media cleanup failed:",
        result.error
      );

      alert(
        "Thumbnail removal was saved, but the old media could not be deleted."
      );
    }
  }
} catch (error) {
  alert(
    error instanceof Error
      ? error.message
      : "Failed to remove thumbnail"
  );
}
    }}
    className="mt-2 w-full rounded-md border border-red-500/20 px-3 py-2 text-left text-xs text-red-600 transition-opacity hover:opacity-60"
  >
    REMOVE THUMBNAIL
  </button>
)}



    {/* DONE */}
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setEditingProject(null);
setHoveredEditProject(null);
      }}
      className="mt-3 w-full border-t border-black/10 pt-2 text-left text-[8px] uppercase tracking-[0.12em] text-black/30 hover:text-black/60 dark:border-white/10 dark:text-white/30 dark:hover:text-white/60"
    >
      Done
    </button>


  </div>
)}
  </div>
))}

  {projects.map((project) =>
    project.frames.map((frame) => {
      const frameKey = `${project.id}:${frame.id}`;

      return (

        <div
  key={frameKey}
  ref={(element) => {
    frameLabelRefs.current[frameKey] = element;
  }}
  className={`absolute left-0 top-0 whitespace-nowrap ${
  editingFrameTitle === frameKey
    ? "pointer-events-auto"
    : "pointer-events-none"
} text-[8px] leading-none uppercase tracking-[0.16em] text-black/35 dark:text-white/35 transition-opacity ${
  hoveredFrameId === frameKey ||
editingFrameTitle === frameKey
  ? "opacity-100"
  : "opacity-0"
}`}
  onDoubleClick={(e) => {
  e.preventDefault();
  e.stopPropagation();

    if (!isAdmin) return;
    if (!unlockedProjects[project.id]) return;

    setEditingFrameTitle(frameKey);
  }}
>
  {editingFrameTitle === frameKey ? (
    <input
  autoFocus
  value={frame.title}
  onChange={(e) =>
    handleFrameTitleChange(
      project.id,
      frame.id,
      e.target.value
    )
  }
  onPointerDown={(e) => {
    e.stopPropagation();
  }}
  onMouseDown={(e) => {
    e.stopPropagation();
  }}
  onClick={(e) => {
    e.stopPropagation();
  }}
  onBlur={() => {
    setEditingFrameTitle(null);
  }}
  onKeyDown={(e) => {
    e.stopPropagation();

    if (e.key === "Enter") {
      e.currentTarget.blur();
    }

    if (e.key === "Escape") {
      setEditingFrameTitle(null);
    }
  }}
  className="w-auto min-w-[40px] border-none bg-transparent p-0 text-[8px] uppercase tracking-[0.16em] outline-none"
/>
  ) : (
    frame.title
  )}
</div>

      );
    })


       )}
</div>
</div>


{uploadingFrameMedia && (
  <div className="pointer-events-none fixed left-1/2 top-1/2 z-[100] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/10 bg-white/90 px-4 py-2.5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-zinc-900/90">
    <div className="flex items-center gap-2 text-xs">
      <span
        className="h-3 w-3 animate-spin rounded-full border border-current border-t-transparent"
        aria-hidden="true"
      />

      <span>
        {uploadProgress.total > 1
          ? `Uploading ${uploadProgress.current} / ${uploadProgress.total}…`
          : "Uploading…"}
      </span>
    </div>
  </div>
)}


{/* ZOOM CONTROLS */}

      <div className="hidden fixed bottom-[4.5rem] right-4 z-50 items-center gap-1 rounded-full bg-white/90 p-1 shadow-sm backdrop-blur-md dark:bg-zinc-900/90 md:flex sm:bottom-6 sm:right-6">

        <button
  onClick={() => zoom(-0.1)}
  data-cursor-target="zoomOut"
  className="flex h-8 w-8 items-center justify-center rounded-full text-sm hover:bg-black/5 sm:h-9 sm:w-9"
>
  −
</button>

<button
  onClick={resetView}
  className="flex h-8 w-8 items-center justify-center rounded-full text-[10px] hover:bg-black/5 dark:hover:bg-white/5 sm:h-9 sm:w-9"
>
  ⌖
</button>

<button
  onClick={() => zoom(0.1)}
  data-cursor-target="zoomIn"
  className="flex h-8 w-8 items-center justify-center rounded-full text-sm hover:bg-black/5 sm:h-9 sm:w-9"
>
  +
</button>

      </div>

            {/* MINIMAP */}

      <div className="fixed bottom-6 left-6 z-50 hidden h-28 w-44 overflow-hidden rounded-xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-zinc-900/70 p-2 backdrop-blur-md">

        <div className="relative h-full w-full">

          {projects.map(
            (project) => {
              const position =
                physicsPositions[
                  project.id
                ] ??
                projectPositions[
                  project.id
                ] ??
                project.position;

              return (
                <div
                  key={project.id}
                  className="absolute h-6 w-10 rounded bg-black/10 dark:bg-white/10"
                  style={{
                    left:
                      position.x / 25,
                    top:
                      position.y / 25,
                  }}
                />
              );
            }
          )}

          <div className="absolute left-2 top-2 h-16 w-24 rounded border border-black/60 dark:border-white/60" />

        </div>

      </div>


      {/* HIDDEN FRAME MEDIA INPUT */}


      <input
  ref={frameFileInputRef}
  id="frame-file-input"
  type="file"
  multiple
  accept="image/*,video/*,.gif,.pdf"
  style={{
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0,
    pointerEvents: "none",
  }}
  onChange={async (e) => {
  const input = e.currentTarget;
  const files = Array.from(
    e.target.files ?? []
  );

    if (files.length === 0) {
    pendingThumbnailDropProjectId.current = null;
    setSelectingFrameMedia(null);
    return;
  }

  const droppedProjectId =
    pendingThumbnailDropProjectId.current;

  pendingThumbnailDropProjectId.current = null;

  const selection = droppedProjectId
    ? `thumbnail:${droppedProjectId}`
    : selectingFrameMedia;

  if (!selection) {
    input.value = "";
    return;
  }

  const projectId = selection.startsWith("thumbnail:")
  ? selection.slice("thumbnail:".length)
  : selection.split(":")[0];
  try {
    const project =
      projectsRef.current.find(
        (project) =>
          project.id === projectId
      );

      setUploadingFrameMedia(true);
setUploadProgress({
  current: 0,
  total: files.length,
});

    if (!project) {
      throw new Error(
        "Project not found"
      );
    }


    // INDEPENDENT THUMBNAIL UPLOAD
if (selection.startsWith("thumbnail:")) {
  const file = files[0];

  const uploadFile = file.type.startsWith("image/")
  ? await optimizeImage(file)
  : file;

console.log("Thumbnail optimization:", {
  originalSize: file.size,
  uploadedSize: uploadFile.size,
  originalType: file.type,
  uploadedType: uploadFile.type,
});

  const isImage = file.type.startsWith("image/");
  const isVideo = file.type.startsWith("video/");

  if (!isImage && !isVideo) {
    throw new Error(
      "Please select an image or video for the thumbnail."
    );
  }

    // Request a temporary R2 upload URL.
  const response = await fetch("/api/work/upload-url", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      projectId,
      fileName: uploadFile.name,
      contentType: uploadFile.type,
    }),
  });

  const result = await response.json();

  if (
    !response.ok ||
    typeof result.uploadUrl !== "string" ||
    typeof result.publicUrl !== "string" ||
    typeof result.storageKey !== "string"
  ) {
    throw new Error(
      result.error || "Could not prepare thumbnail upload"
    );
  }

  // Upload the file directly to R2.
  const uploadResponse = await fetch(result.uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": uploadFile.type,
    },
    body: uploadFile,
  });

  if (!uploadResponse.ok) {
    throw new Error("Thumbnail upload to R2 failed");
  }

    // Read dimensions locally instead of downloading the uploaded file again.
  const localPreviewUrl = URL.createObjectURL(uploadFile);

  const dimensions = await new Promise<{
    width: number;
    height: number;
  }>((resolve) => {
    const finish = (width: number, height: number) => {
      URL.revokeObjectURL(localPreviewUrl);
      resolve({ width, height });
    };

    if (isImage) {
      const image = new Image();

      image.onload = () =>
        finish(image.naturalWidth, image.naturalHeight);

      image.onerror = () => finish(420, 300);

      image.src = localPreviewUrl;
    } else {
      const video = document.createElement("video");

      video.preload = "metadata";

      video.onloadedmetadata = () =>
        finish(video.videoWidth || 420, video.videoHeight || 300);

      video.onerror = () => finish(420, 300);

      video.src = localPreviewUrl;
    }
  });

  const previousThumbnail = project.thumbnail;

const updatedProject: Project = {
  ...project,
    thumbnail: {
    type: file.type === "image/gif"
  ? "gif"
  : isVideo
  ? "video"
  : "image",
    src: result.publicUrl,
    storageKey: result.storageKey,
    ...dimensions,
  },
};

const updatedProjects = projectsRef.current.map((item) =>
  item.id === projectId ? updatedProject : item
);

// Update the ref immediately so subsequent saves see the latest data.
projectsRef.current = updatedProjects;
setProjects(updatedProjects);

// Persist the new thumbnail before deleting the old asset.
const saved = await saveProject(
  projectId,
  undefined,
  updatedProject
);

if (!saved) {
  throw new Error(
    "Thumbnail uploaded, but saving failed. The previous thumbnail was retained."
  );
}

// Only delete the previous asset after the new thumbnail is saved.
const hasPreviousStorageKey =
  typeof previousThumbnail?.storageKey === "string" &&
  previousThumbnail.storageKey !== result.storageKey;

if (hasPreviousStorageKey) {
  const deleteResponse = await fetch("/api/work/delete", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      projectId,
      type: "thumbnail-asset",
      storageKey: previousThumbnail.storageKey,
    }),
  });

  const deleteResult = await deleteResponse.json();

  if (!deleteResponse.ok || !deleteResult.success) {
    console.error(
      "Previous thumbnail cleanup failed:",
      deleteResult.error
    );
  }
}

console.log("THUMBNAIL UPLOAD AND SAVE SUCCESS:", result.publicUrl);
}


    // EXISTING FRAME MEDIA CHANGE
    else {
      if (files.length > 1) {
        console.warn(
          "Multiple files selected for an existing frame. Using the first file only."
        );
      }

      const file = files[0];

      let type: ProjectFrame["type"];

      if (
        file.type ===
        "application/pdf"
      ) {
        type = "pdf";
      } else if (
        file.type.startsWith(
          "video/"
        )
      ) {
        type = "video";
      } else if (
        file.type === "image/gif" ||
        file.name
          .toLowerCase()
          .endsWith(".gif")
      ) {
        type = "gif";
      } else if (
        file.type.startsWith(
          "image/"
        )
      ) {
        type = "image";
      } else {
        throw new Error(
          `Unsupported file type: ${file.type}`
        );
      }

      const [
        existingProjectId,
        frameId,
      ] = selection.split(":");

      const uploadFile =
  type === "image"
    ? await optimizeImage(file)
    : file;

console.log("Frame optimization:", {
  originalSize: file.size,
  uploadedSize: uploadFile.size,
  originalType: file.type,
  uploadedType: uploadFile.type,
});

      setUploadProgress({
  current: 1,
  total: 1,
});

            // Request a temporary R2 upload URL.
      const response = await fetch(
        "/api/work/upload-url",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            projectId: existingProjectId,
            fileName: uploadFile.name,
            contentType: uploadFile.type,
          }),
        }
      );

      const result = await response.json();

      if (
        !response.ok ||
        typeof result.uploadUrl !== "string" ||
        typeof result.publicUrl !== "string" ||
        typeof result.storageKey !== "string"
      ) {
        throw new Error(
          result.error || "Could not prepare frame upload"
        );
      }

      // Upload directly to R2.
      const uploadResponse = await fetch(
        result.uploadUrl,
        {
          method: "PUT",
          headers: {
            "Content-Type": uploadFile.type,
          },
          body: uploadFile,
        }
      );

      if (!uploadResponse.ok) {
        throw new Error("Frame upload to R2 failed");
      }

      const publicUrl = result.publicUrl;

      setProjects((current) =>
        current.map(
          (project) =>
            project.id ===
            existingProjectId
              ? {
                  ...project,
                  frames:
                    project.frames.map(
                      (frame) =>
                        frame.id ===
                        frameId
                          ? {
                              ...frame,
                              type,
                              src: publicUrl,
                              storageKey: result.storageKey,
                              title: file.name,
                            }
                          : frame
                    ),
                }
              : project
        )
      );
    }

        setUploadingFrameMedia(false);

    setUploadProgress({
      current: 0,
      total: 0,
    });

    setSelectingFrameMedia(null);
    input.value = "";
  } catch (error) {
    console.error(
      "FRAME UPLOAD ERROR:",
      error
    );

    setUploadingFrameMedia(false);

    setUploadProgress({
      current: 0,
      total: 0,
    });

    setSelectingFrameMedia(null);
    input.value = "";
  }
}}
/>

    </main>
  );
}