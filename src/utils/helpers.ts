export const pickEnum = <T extends Record<string, string | number>, K extends keyof T>(enumObj: T, keys: readonly K[]): Pick<T, K> => {
  return keys.reduce(
    (acc, key) => {
      acc[key] = enumObj[key];
      return acc;
    },
    {} as Pick<T, K>
  );
};

export const pickFields = <Source extends object, Fields extends object>(source: Source, fields: Fields): Pick<Source, keyof Fields & keyof Source> =>
  Object.fromEntries(Object.keys(fields).map((key) => [key, source[key as keyof Source]])) as Pick<Source, keyof Fields & keyof Source>;
