#!/usr/bin/env python3
import sys
import os

# Read the file
with open('app/page.tsx', 'r') as f:
    content = f.read()

# The old moon SVG section
old_moon = '''/* Moon */
            <span
              aria-hidden="true"
              className={`relative z-10 grid h-[22px] w-[24px] place-items-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                dark
                  ? "rotate-0 scale-100 text-neutral-100"
                  : "-rotate-[18deg] scale-90 text-neutral-900/35"
              }`}
            >
              <svg
                className="h-[13px] w-[13px]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            </span>'''

# The new moon component
new_moon = '''/* Moon */
            <Moon className="relative z-10 h-[22px] w-[24px] place-items-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                dark
                  ? "rotate-0 scale-100 text-neutral-100"
                  : "-rotate-[18deg] scale-90 text-neutral-900/35"
              }"/>'''

if old_moon in content:
    content = content.replace(old_moon, new_moon)
    with open('app/page.tsx', 'w') as f:
        f.write(content)
    print('Replaced moon icon successfully')
    sys.exit(0)
else:
    print('Pattern not found in file')
    # Debug: try to find what's actually there
    idx = content.find('/* Moon */')
    if idx >= 0:
        print(f'Found /* Moon */ at position {idx}')
        print(content[idx:idx+500])
    sys.exit(1)