"use client";

import { useRef } from "react";
import { menu, site } from "@/content";
import { Action } from "./Action";

/** Stage.tsx marks the link of the section on screen with aria-current. */
export function Nav() {
  const sheet = useRef<HTMLElement>(null);
  const links = (
    <ul>
      {menu.map((item) => (
        <li key={item.href}>
          <a href={item.href} onClick={() => sheet.current?.matches(":popover-open") && sheet.current.hidePopover()}>
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );
  return (
    <header className="nav">
      <a href="#top" className="nav-name">{site.name}</a>
      <nav aria-label="Main" className="nav-links">{links}</nav>
      <div className="flex items-center gap-2">
        <Action link={site.contact} kind="dark" className="max-lg:min-h-11 max-lg:px-5" />
        <button type="button" className="nav-menu" popoverTarget="menu" aria-label="Menu">
          <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M3 7h14M3 13h14" />
          </svg>
        </button>
      </div>
      <nav ref={sheet} id="menu" popover="auto" aria-label="Sections" className="nav-sheet">{links}</nav>
    </header>
  );
}
