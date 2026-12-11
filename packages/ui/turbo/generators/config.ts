import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PlopTypes } from "@turbo/gen";

type ComponentAnswersType = {
  name: string;
};

type PackageJsonType = {
  exports: Record<string, string>;
};

const componentNameRegex = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

const registerComponent: PlopTypes.CustomActionFunction = async (
  answers,
  _config,
  plop,
) => {
  const { name } = answers as ComponentAnswersType;
  const workspaceRoot = plop.getDestBasePath();
  const barrelPath = path.join(workspaceRoot, "src", "components", "index.ts");
  const packageJsonPath = path.join(workspaceRoot, "package.json");

  const barrel = await readFile(barrelPath, "utf8");
  const barrelLine = `export * from "./${name}";`;

  if (!barrel.includes(barrelLine)) {
    await writeFile(barrelPath, `${barrel.trimEnd()}\n${barrelLine}\n`);
  }

  const packageJson = JSON.parse(
    await readFile(packageJsonPath, "utf8"),
  ) as PackageJsonType;
  packageJson.exports[`./${name}`] = `./src/components/${name}/index.ts`;
  await writeFile(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`);

  return `Registered @repo/ui/${name}`;
};

export default function generator(plop: PlopTypes.NodePlopAPI): void {
  plop.setGenerator("react-component", {
    description: "Scaffold a @repo/ui component with its barrel and export",
    prompts: [
      {
        type: "input",
        name: "name",
        message: "Component name (kebab-case, e.g. email-preview):",
        validate: (value?: string) =>
          componentNameRegex.test(value ?? "") ||
          "Use kebab-case, e.g. email-preview.",
      },
      {
        type: "confirm",
        name: "isClientComponent",
        message: 'Add "use client" for browser interactivity?',
        default: false,
      },
    ],
    actions: [
      {
        type: "add",
        path: "src/components/{{kebabCase name}}/{{kebabCase name}}.tsx",
        templateFile: "templates/component.tsx.hbs",
      },
      {
        type: "add",
        path: "src/components/{{kebabCase name}}/index.ts",
        templateFile: "templates/index.ts.hbs",
      },
      registerComponent,
    ],
  });
}
