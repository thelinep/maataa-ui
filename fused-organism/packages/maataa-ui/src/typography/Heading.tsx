import React from "react";
import { typographyTokens } from "../tokens";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level: HeadingLevel;
  size?: keyof typeof typographyTokens.fontSize;
  children: React.ReactNode;
}

/** Semantic heading whose visual size can vary independently of its document level. */
export function Heading({ level, size, style, children, ...props }: HeadingProps) {
  const Tag = `h${level}` as const;
  return <Tag {...props} style={{ fontFamily: typographyTokens.fontFamily.base, fontSize: size ? typographyTokens.fontSize[size] : undefined, lineHeight: 1.55, margin: 0, ...style }}>{children}</Tag>;
}
