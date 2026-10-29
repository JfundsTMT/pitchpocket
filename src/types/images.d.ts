// Metro resolves image imports to a numeric asset id at runtime; TS has no
// built-in declaration for that, so static image imports (`import bg from
// '...png'`) don't type-check without this.
declare module '*.png' {
  const value: number;
  export default value;
}

declare module '*.jpg' {
  const value: number;
  export default value;
}
