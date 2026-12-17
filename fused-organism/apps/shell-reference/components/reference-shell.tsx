"use client";
import { useMemo, useState } from "react";
import {
  ShellFrame,
  ShellProvider,
  type LayoutPreferences,
  type NavModel,
  type ShellMode,
} from "@maataa/shell";

const preferences: LayoutPreferences = {
  mode: "rail",
  railCollapsed: false,
  helperOpen: false,
  pageIntrosEnabled: true,
};
const products = {
  film: {
    name: "Film",
    title: "Schedule",
    workspace: "Northlight Pictures",
    context: "The River Cut",
    nav: [
      { id: "home", label: "Today", href: "#today", icon: "⌂" },
      { id: "development", label: "Development", href: "#development", icon: "✎" },
      { id: "script", label: "Screenplay", href: "#script", icon: "▤" },
      { id: "breakdown", label: "Breakdown", href: "#breakdown", icon: "◫" },
      { id: "shots", label: "Storyboard", href: "#shots", icon: "▧" },
    ],
  },
  events: {
    name: "Events",
    title: "Event workspace",
    workspace: "Harbor Arts Collective",
    context: "Lantern Sessions",
    nav: [
      { id: "overview", label: "Overview", href: "#overview", icon: "⌂" },
      { id: "program", label: "Program", href: "#program", icon: "▦" },
      { id: "speakers", label: "Speakers", href: "#speakers", icon: "◉" },
      { id: "attendees", label: "Attendees", href: "#attendees", icon: "♙" },
      { id: "venue", label: "Venue", href: "#venue", icon: "⌖" },
    ],
  },
} as const;
type ProductKey = keyof typeof products;

export default function ReferenceShell({ initialMode }: { initialMode: ShellMode }) {
  const [product, setProduct] = useState<ProductKey>("film");
  const current = products[product];
  const navModel: NavModel = useMemo(
    () => ({
      areas: [
        {
          id: product,
          label: current.name,
          groups: [{ id: "work", label: "Workspace", items: [...current.nav] }],
        },
      ],
      context: { title: current.context, subtitle: "Active context" },
      productionContext: { name: current.context, role: "Producer" },
    }),
    [product, current],
  );
  return (
    <ShellProvider
      user={{
        id: "demo-user",
        name: "Asha Rao",
        email: "asha@example.test",
        roles: ["producer", "organizer"],
      }}
      preferences={{ ...preferences, mode: initialMode }}
    >
      <ShellFrame
        productName="MAATAA"
        topBarContent={
          <div className="reference-product">
            <label htmlFor="sample-product">Sample product</label>
            <select
              id="sample-product"
              aria-label="Sample product"
              value={product}
              onChange={(event) => setProduct(event.target.value as ProductKey)}
            >
              <option value="film">Film</option>
              <option value="events">Events</option>
            </select>
          </div>
        }
        navModel={navModel}
        pageTitle={current.title}
        pageStatus="Approved v1"
        breadcrumbs={[{ label: current.name }, { label: current.context }]}
        actions={[
          { id: "save", label: "Save draft", onSelect: () => {}, primary: false },
          { id: "share", label: "Share", onSelect: () => {} },
          {
            id: "create",
            label: product === "film" ? "New scene" : "Add session",
            onSelect: () => {},
            primary: true,
          },
        ]}
        contextSwitch={{
          workspaces: [{ id: "sample", name: current.workspace }],
          currentWorkspaceId: "sample",
          contexts: [{ id: "context", name: current.context }],
          currentContextId: "context",
        }}
        helper={
          <>
            <h2>Context help</h2>
            <p>{current.context} is sample data for the MAATAA product-neutral shell.</p>
          </>
        }
      >
        <article className="sample-content" data-testid="first-work">
          <div className="sample-banner">
            {product === "film" ? "Film production · Sample project" : "Events · Sample event"}
          </div>
          <h2>{product === "film" ? "This week on set" : "Next up in the program"}</h2>
          <p>
            {product === "film"
              ? "Review the screenplay, scene breakdown and storyboard for the next production day."
              : "Review the program, speaker arrivals and venue setup for the next event day."}
          </p>
          <div className="sample-grid">
            {current.nav.slice(1, 4).map((item) => (
              <section className="sample-card" key={item.id}>
                <strong>{item.label}</strong>
                <p>Sample {item.label.toLowerCase()} overview</p>
              </section>
            ))}
          </div>
        </article>
      </ShellFrame>
    </ShellProvider>
  );
}
