// utils/getEnv.ts

export const getEnv = (key: string, defaultValue: string = ""): string => {
  const val = process.env[key] ?? defaultValue;
  if (!val) throw new Error("Missing env variable: " + key);
  return val;
};
