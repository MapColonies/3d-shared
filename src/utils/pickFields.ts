export const pickFields = <Source extends object, Fields extends object>(source: Source, fields: Fields): Pick<Source, keyof Fields & keyof Source> =>
  Object.fromEntries(Object.keys(fields).map((key) => [key, source[key as keyof Source]])) as Pick<Source, keyof Fields & keyof Source>;
