import { useEffect } from 'react';
import Story from '../components/story/Story';
import StudioSection from '../components/StudioSection';

export default function Home() {
  useEffect(() => {
    document.title = 'MORVEX';
  }, []);

  return (
    <>
      <Story />
      <StudioSection />
    </>
  );
}
