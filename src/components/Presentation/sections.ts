export type Section = {
  verse: number;
  chorus: boolean;
  label: string;
  content: string | VocalPart[][];
};

export function lyricLines(text: string) {
  return text
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim() || '\u00a0');
}

// Keep each call with its response when advancing through a long chorus.
function groupVoices(parts: VocalPart[]) {
  const pairs: VocalPart[][] = [];
  for (const part of parts) {
    if (part.part === 'soprano' || !pairs.length) pairs.push([]);
    pairs[pairs.length - 1].push(part);
  }
  return pairs;
}

export function sectionsFor(song: Song) {
  const sections: Section[] = [];
  const count = song.verse.length;
  const chorus = song.chorusParts?.length ? groupVoices(song.chorusParts) : song.chorus;

  song.verse.forEach((content, index) => {
    const verse = index + 1;
    sections.push({ verse, chorus: false, label: `Verse ${verse} of ${count}`, content });
    if (chorus) {
      sections.push({
        verse,
        chorus: true,
        label: count === 1 ? 'Chorus' : `Chorus ${verse} of ${count}`,
        content: chorus,
      });
    }
  });
  return sections;
}
