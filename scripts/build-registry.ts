import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

type Item = {
  name: string;
  type: "registry:component" | "registry:block" | "registry:file";
  files: string[];
  dependencies?: string[];
  registryDependencies?: string[];
  description: string;
};

const items: Item[] = [
  {
    name: "theme",
    type: "registry:file",
    files: ["src/app/globals.css"],
    description: "LatsMarbls tokens: colours, type, radii, density, dark mode.",
  },
  {
    name: "starter-shell",
    type: "registry:block",
    files: [
      "src/components/starter/console-shell.tsx",
      "src/components/starter/account-popover.tsx",
      "src/components/starter/ui.tsx",
      "src/components/ui/status-badge.tsx",
      "src/access-control/principal-context.tsx",
    ],
    dependencies: ["lucide-react", "sonner"],
    registryDependencies: ["button", "dropdown-menu", "sheet", "avatar"],
    description: "248px console sidebar, 60px top bar, account popover, principal context.",
  },
  {
    name: "security-card",
    type: "registry:block",
    files: [
      "src/components/starter/security-card.tsx",
      "src/components/starter/mfa-dialog.tsx",
      "src/components/starter/session-dialog.tsx",
      "src/components/starter/ui.tsx",
      "src/components/ui/status-badge.tsx",
    ],
    dependencies: ["lucide-react", "sonner"],
    registryDependencies: ["button", "dialog"],
    description: "Password / MFA / active sessions panel with enabled and setup dialogs.",
  },
  {
    name: "profile-sections",
    type: "registry:block",
    files: [
      "src/components/starter/profile-sections.tsx",
      "src/components/starter/security-card.tsx",
      "src/components/starter/mfa-dialog.tsx",
      "src/components/starter/session-dialog.tsx",
      "src/components/starter/ui.tsx",
      "src/components/ui/status-badge.tsx",
    ],
    dependencies: ["lucide-react", "sonner"],
    registryDependencies: ["button", "dialog", "avatar"],
    description: "Profile details plus security panels.",
  },
  {
    name: "data-table",
    type: "registry:block",
    files: [
      "src/components/patterns/data/data-table.tsx",
      "src/components/patterns/data/empty-state.tsx",
    ],
    dependencies: ["lucide-react"],
    registryDependencies: ["table", "checkbox", "skeleton"],
    description: "Selectable data table with loading and empty states.",
  },
  {
    name: "index-template",
    type: "registry:block",
    files: [
      "src/components/patterns/templates/index-template.tsx",
      "src/components/patterns/page/page-header.tsx",
      "src/components/patterns/page/tabs-bar.tsx",
      "src/components/patterns/page/status-tabs.tsx",
      "src/components/patterns/page/toolbar.tsx",
      "src/components/patterns/page/pagination-strip.tsx",
      "src/components/patterns/data/data-table.tsx",
      "src/components/patterns/data/empty-state.tsx",
    ],
    dependencies: ["lucide-react"],
    registryDependencies: ["button", "dropdown-menu", "table", "checkbox", "skeleton"],
    description: "Index page shell: header, tabs, status tabs, toolbar, table, pagination.",
  },
  {
    name: "detail-template",
    type: "registry:block",
    files: [
      "src/components/patterns/templates/detail-template.tsx",
      "src/components/patterns/data/record-header.tsx",
      "src/components/patterns/data/panel.tsx",
      "src/components/patterns/data/stat-card.tsx",
      "src/components/patterns/data/activity-feed.tsx",
    ],
    dependencies: ["lucide-react"],
    registryDependencies: ["tabs", "avatar"],
    description: "Record detail shell with stats, split panels and activity feed.",
  },
];

function buildItem(item: Item) {
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: item.name,
    type: item.type,
    description: item.description,
    dependencies: item.dependencies ?? [],
    registryDependencies: item.registryDependencies ?? [],
    files: item.files.map((file) => ({
      path: file.replace(/^src\//, ""),
      type: item.type === "registry:file" ? "registry:file" : "registry:component",
      content: readFileSync(file, "utf8"),
    })),
  };
}

mkdirSync("public/r", { recursive: true });
const built = items.map(buildItem);
for (const item of built) {
  writeFileSync(`public/r/${item.name}.json`, JSON.stringify(item, null, 2));
}

writeFileSync(
  "public/r/registry.json",
  JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name: "latsmarbls",
      homepage: "https://github.com/",
      items: items.map((item) => ({
        name: item.name,
        type: item.type,
        description: item.description,
        files: item.files.map((file) => ({ path: file, type: item.type })),
      })),
    },
    null,
    2
  )
);

console.log(`Wrote ${built.length} registry items to public/r`);
