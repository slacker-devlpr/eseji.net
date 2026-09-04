import { useEffect, useState } from 'react';
import Button from './Button';
import { parseAnnotatedText } from '../lib/parseAnnotatedText';

const GRADE_LABELS = {
  1: 'nezadostno',
  2: 'zadostno',
  3: 'dobro',
  4: 'prav dobro',
  5: 'odlično',
};

export default function AnalysisResult({ result, onAgain, onStartOver }) {
  const { grade, analysis, improvements, annotated_text, annotations } = result;
  const label = GRADE_LABELS[grade] || '';
  const segments = parseAnnotatedText(annotated_text, annotations);
  const [openIndex, setOpenIndex] = useState(null);

  useEffect(() => {
    if (openIndex == null) return undefined;
    const onDocClick = (e) => {
      if (!e.target.closest('.annotation')) {
        setOpenIndex(null);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, [openIndex]);

  const renderSegment = (seg, i) => {
    if (seg.type === 'text') {
      return <span key={i}>{seg.text}</span>;
    }

    const kindClass =
      seg.kind === 'napaka' ? 'annotation--napaka' : 'annotation--slabo';
    const bubbleId = `annotation-bubble-${i}`;

    return (
      <span
        key={i}
        className={`annotation ${kindClass}${openIndex === i ? ' is-open' : ''}`}
      >
        <button
          type="button"
          className="annotation-mark"
          onClick={() => setOpenIndex(openIndex === i ? null : i)}
          aria-expanded={openIndex === i}
          aria-describedby={bubbleId}
        >
          {seg.text}
        </button>
        <span className="annotation-bubble" id={bubbleId} role="tooltip">
          {seg.comment}
        </span>
      </span>
    );
  };

  return (
    <div className="step">
      <div className="analysis-result">
        <div className="grade-block">
          <span className="grade-number">{grade}</span>
          <span className="grade-label">{label}</span>
        </div>

        <section className="result-section" aria-label="Analiza">
          <h2 className="result-heading">Analiza</h2>
          <p className="result-text">{analysis}</p>
        </section>

        <section className="result-section" aria-label="Predlogi za izboljšavo">
          <h2 className="result-heading">Predlogi za izboljšavo</h2>
          <p className="result-text">{improvements}</p>
        </section>

        <section className="result-section" aria-label="Spis z oznakami">
          <h2 className="result-heading">Tvoj spis z oznakami</h2>
          <p className="result-hint">Klikni ali se dotakni podčrtanega dela za razlago.</p>
          <div className="annotated-text">{segments.map(renderSegment)}</div>
        </section>

        <div className="actions result-actions">
          <Button variant="primary" block onClick={onAgain}>
            Analiziraj znova
          </Button>
          <Button variant="secondary" block onClick={onStartOver}>
            Začni znova
          </Button>
        </div>
      </div>
    </div>
  );
}
