import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";
import { createInterface } from "node:readline/promises";
import { relative } from "node:path";

export const BRAND = "🦐";

export function formatPath(from: string, to: string): string {
  const value = relative(from, to) || ".";
  return value.startsWith(".") ? value : `./${value}`;
}

export async function exists(path: string): Promise<boolean> {
  try {
    await access(path, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

export async function safeRead(path: string): Promise<string | null> {
  try {
    return await readFile(path, "utf8");
  } catch {
    return null;
  }
}

export function levenshtein(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const matrix = Array.from({ length: rows }, () => Array<number>(cols).fill(0));

  for (let i = 0; i < rows; i += 1) {
    matrix[i][0] = i;
  }

  for (let j = 0; j < cols; j += 1) {
    matrix[0][j] = j;
  }

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost,
      );
    }
  }

  return matrix[a.length][b.length];
}

export async function withPrompts<T>(
  run: (helpers: {
    ask: (question: string, defaultValue?: string) => Promise<string>;
    confirm: (question: string, defaultYes?: boolean) => Promise<boolean>;
    choose: <TValue extends string>(question: string, options: readonly TValue[], defaultValue: TValue) => Promise<TValue>;
  }) => Promise<T>,
): Promise<T> {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const ask = async (question: string, defaultValue?: string): Promise<string> => {
    const prompt = defaultValue ? `${question} (${defaultValue}): ` : `${question}: `;
    const answer = (await rl.question(prompt)).trim();
    return answer || defaultValue || "";
  };

  const confirm = async (question: string, defaultYes = true): Promise<boolean> => {
    const suffix = defaultYes ? "Y/n" : "y/N";
    const answer = (await rl.question(`${question} (${suffix}): `)).trim().toLowerCase();

    if (answer === "") {
      return defaultYes;
    }

    return answer === "y" || answer === "yes";
  };

  const choose = async <TValue extends string>(
    question: string,
    options: readonly TValue[],
    defaultValue: TValue,
  ): Promise<TValue> => {
    const labels = options
      .map((option, index) => `${index + 1}. ${option}${option === defaultValue ? " (default)" : ""}`)
      .join("\n");

    const answer = await ask(`${question}\n${labels}\nEnter choice`, String(options.indexOf(defaultValue) + 1));
    const byIndex = Number(answer);

    if (!Number.isNaN(byIndex) && byIndex >= 1 && byIndex <= options.length) {
      return options[byIndex - 1];
    }

    const matched = options.find((option) => option.toLowerCase() === answer.toLowerCase());
    return matched ?? defaultValue;
  };

  try {
    return await run({ ask, confirm, choose });
  } finally {
    rl.close();
  }
}

export function serializeValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "null";
  }

  if (typeof value === "string") {
    return value;
  }

  return JSON.stringify(value);
}
