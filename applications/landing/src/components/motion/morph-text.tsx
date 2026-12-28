import { Fragment, type CSSProperties, type ReactNode } from "react";

type MorphTextProperties = {
  text: string;
  isByLetter?: boolean;
  startOrder?: number;
};

const LETTER_ORDER_STEP = 0.45;

export function orderStyle(order: number): CSSProperties {
  return { "--order": order } as CSSProperties;
}

export function MorphText(properties: MorphTextProperties): ReactNode {
  const words = properties.text.split(" ");
  const startOrder = properties.startOrder ?? 0;

  return (
    <>
      <span className="sr-only">{properties.text}</span>
      <span aria-hidden="true">
        {words.map((word, wordPosition) => (
          <Fragment key={`${word}-${wordPosition}`}>
            {properties.isByLetter ? (
              <span className="inline-block whitespace-nowrap">
                {Array.from(word).map((letter, letterPosition) => (
                  <span key={letterPosition} className="morph inline-block" style={orderStyle(startOrder + (words.slice(0, wordPosition).join("").length + letterPosition) * LETTER_ORDER_STEP)}>
                    {letter}
                  </span>
                ))}
              </span>
            ) : (
              <span className="morph inline-block" style={orderStyle(startOrder + wordPosition)}>
                {word}
              </span>
            )}
            {wordPosition < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </>
  );
}
