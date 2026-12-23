import { useEffect, useState } from 'react';

// CSS로 못 하는 경우(표 칸 구성 자체를 바꿀 때)만 씀. theme.media 값('@media (...)')을 그대로 받음.
export function useMediaQuery(media: string): boolean {
  const query = media.replace(/^@media\s*/, '');
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, [query]);
  return matches;
}
