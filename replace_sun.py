#!/usr/bin/env python3
import sys
import os

# Read the file
with open('app/page.tsx', 'r') as f:
    content = f.read()

# The old sun SVG section
old_sun = '''/* Sun */
            <span
              aria-hidden="true"
              className={`relative z-10 grid h-[22px] w-[24px] place-items-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                !themeReady || !dark
                  ? "rotate-0 scale-100 text-neutral-900"
                  : "rotate-45 scale-90 text-neutral-100/35"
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
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            </span>'''

# The new sun component
new_sun = '''/* Sun */
            <Sun className="relative z-10 h-[22px] w-[24px] place-items-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                !themeReady || !dark
                  ? "rotate-0 scale-100 text-neutral-900"
                  : "rotate-45 scale-90 text-neutral-100/35"
            }"/>'''

if old_sun in content:
    content = content.replace(old_sun, new_sun)
    with open('app/page.tsx', 'w') as f:
        f.write(content)
    print('Replaced sun icon successfully')
    sys.exit(0)
else:
    print('Pattern not found in file')
    # Debug: try to find what's actually there
    idx = content.find('/* Sun */')
    if idx >= 0:
        print(f'Found /* Sun */ at position {idx}')
        print('Context:')
        print(content[idx:idx+600])
    sys.exit(1)