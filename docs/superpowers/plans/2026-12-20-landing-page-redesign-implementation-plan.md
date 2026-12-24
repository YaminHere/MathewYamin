# Landing Page Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the personal website to have a clean landing/home page at `localhost:3000` with a prominent button linking to `/bio`, and move the current home page content to `/bio`. The `/bio` page will contain the existing portfolio/work data.

**Architecture:**
- The website uses Next.js 15 with App Router (`app/` directory).
- Current home page (`app/page.tsx`) displays selected projects (featured on homepage).
- New structure: `/bio` page holds all the former home page content; root `/` becomes a minimal landing with entry CTA.

**Tech Stack:**
- Next.js 15, React 19, Motion Primitives (framer-motion)
- Tailwind CSS for styling
- Existing data: `ProjectData`, `getProjects`, `toggleHomepageFeatured`, `Classification`, `projects.json`, blog data, work experience data
- Components: `HomeContent`, `ProjectsList`, `MobileWorkPage`, etc.

**Spec:** This plan implements the landing page redesign as discussed.

---

## Global Constraints

- Use the project's existing patterns and conventions (Next.js 15 App Router, Tailwind, framer-motion).
- Do not add new dependencies — leverage what's already installed.
- Preserve all existing data flow (projects, blog, work experience).
- Keep changes minimal and focused.

---

## Review Focus

- The landing page must not break any existing navigation or data flow.
- The `/bio` page must render the same projects/content that the old home page showed.
- Links between `/`, `/bio`, and internal project pages must work.

---

# Implementation Plan

## Task 1: Create `app/bio/page.tsx` (moved home page content)

**Files:**
- Create: `app/bio/page.tsx`
- Create: `app/bio/Layout.tsx` (optional, but keep consistent with app structure)

**Interfaces:**
- Consumes: `getCanvasProjects()`, `HomeContent` data, blog/project metadata
- Produces: A page at `/bio` displaying projects, work experience, and blog preview — same as the old home page

**Step 1: Write the failing test**
Create an integration test that verifies `/bio` page renders without error and contains the expected project cards / work experience preview.

- [ ] **Step 1: Write the failing test**

Create a test file `app/bio/page.test.tsx` (or use an existing test framework) that checks the page renders. Since this is a Next.js page, verify it loads via the test runner.

```typescript
// test: verify /bio page structure
import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { Page } from './page'

describe('Bio page', () => {
  it('renders without error', async () => {
    const { getByText } = render(<Page />)
    // The page should contain expected content
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run the test and confirm it fails (page doesn't exist yet).

- [ ] **Step 3: Implement `app/bio/page.tsx`**

Create the bio page that contains the same content structure as the old home page:

```tsx
import { getCanvasProjects } from './work/project-library'
import { HomeContent } from './home-content'

export const dynamic = "force-dynamic"

export default async function BioPage() {
    const projects = await getCanvasProjects()

    const selectedProjects = projects.filter(
        (project) =>
            project.homepage?.featured === true
    )

    return (
        <HomeContent
            projects={selectedProjects}
            allProjects={projects}
        />
    )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run the test and confirm the page renders successfully.

- [ ] **Step 5: Commit**

```bash
git add app/bio/page.tsx
git commit -m "add bio page with moved home content"
```

---

## Task 2: Create `app/page.tsx` (new landing page)

**Files:**
- Create: `app/page.tsx`

**Interfaces:**
- Consumes: None (standalone landing page)
- Produces: A minimalist landing page at `/` with title, tagline, and CTA button linking to `/bio`

**Step 1: Write the failing test**

Create a test that verifies the landing page renders and has a CTA button.

```typescript
// test: verify landing page renders
import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { Page } from './page'

describe('Landing page', () => {
  it('renders with CTA to bio', async () => {
    const { getByRole } = render(<Page />)
    // Should have a button/link to /bio
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run the test and confirm it fails.

- [ ] **Step 3: Implement `app/page.tsx`**

Create the new landing page. It will be a clean, minimalist page with a central CTA button that navigates to `/bio`:

```tsx
import Link from 'next/link'

export const dynamic = "force-dynamic"

export default function Home() {
    return (
        <main className="min-h-screen flex items-center justify-center px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Building digital experiences that convert
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400 mb-12">
                Product designer focused on brand systems, UI design, and growth optimization
            </p>
            <Link
                href="/bio"
                className="inline-block px-8 py-3 bg-black text-white font-semibold rounded-full hover:bg-zinc-900 transition-colors"
                style={{ fontSize: '1.125rem' }}
            >
                Enter Portfolio →
            </Link>
        </main>
    )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run the test and confirm the page renders with the CTA button.

- [ ] **Step 5: Commit**

```bash
git add app/page.tsx
git commit -m "add landing page with CTA to /bio"
```

---

## Task 3: Update navigation / links consistency

**Files:**
- Modify: `app/layout-shell.tsx` if needed for path-aware rendering
- Modify: Any top-level navigation components

**Step 1: Write the failing test**

Verify that navigation between `/`, `/bio`, and project pages still works correctly.

- [ ] **Step 1: Write the failing test**

- [ ] **Step 2: Run test to verify it fails**

- [ ] **Step 3: Implement necessary updates**

- [ ] **Step 4: Run test to verify it passes**

- [ ] **Step 5: Commit**

---

## Final Review

- [ ] Verify `/` loads the new landing page with CTA to `/bio`
- [ ] Verify `/bio` loads the full home page content (projects, work, blog preview)
- [ ] Verify no broken links or 404s
- [ ] Verify existing data flow (projects, blog, work experience) is preserved
- [ ] Commit all changes
