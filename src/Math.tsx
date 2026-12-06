import katex from 'katex';
export default function MathFormula({ value }: { value: string }) {
  return (
    <span
      className="formula"
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(value, {
          throwOnError: false,
          trust: false,
          output: 'htmlAndMathml',
        }),
      }}
    />
  );
}
