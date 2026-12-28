import styles from './Presentation.module.scss';
import { Section } from './sections';

function Lines({ text }: { text: string }) {
  return text
    .trim()
    .split(/\r?\n/)
    .map((line, i) => (
      <div className={styles.line} data-line key={i}>
        {line.trim() || '\u00a0'}
      </div>
    ));
}

export default function Lyrics({ content }: Pick<Section, 'content'>) {
  if (typeof content === 'string') return <Lines text={content} />;
  return content.map((pair, i) => (
    <div className={styles.exchange} data-exchange key={i}>
      {pair.map(({ text, part }, j) => (
        <div key={j} className={styles.part} data-answer={part === 'baritone'}>
          <span aria-label={part}>{part === 'soprano' ? 'A' : 'B'}</span>
          <div>
            <Lines text={text} />
          </div>
        </div>
      ))}
    </div>
  ));
}
