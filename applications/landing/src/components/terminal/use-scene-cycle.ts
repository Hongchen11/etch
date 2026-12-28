"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

type SceneCycle = {
  position: number;
  isPlaying: boolean;
  canPlay: boolean;
  selectScene: (position: number) => void;
  togglePlaying: () => void;
};

const SCENE_IN_MILLISECONDS = 6000;

export function useSceneCycle(sceneCount: number): SceneCycle {
  const [position, setPosition] = useState(0);
  const [isWanted, setIsWanted] = useState(true);
  const [canPlay, setCanPlay] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const isPlaying = isWanted && canPlay;

  // the server cannot know the motion preference, so it is read after hydration
  useEffect(() => setCanPlay(!shouldReduceMotion), [shouldReduceMotion]);

  useEffect(() => {
    if (!isPlaying) return;

    const timer = setTimeout(() => setPosition((position + 1) % sceneCount), SCENE_IN_MILLISECONDS);

    return () => clearTimeout(timer);
  }, [isPlaying, position, sceneCount]);

  function selectScene(chosenPosition: number): void {
    setIsWanted(false);
    setPosition(chosenPosition);
  }

  return { position, isPlaying, canPlay, selectScene, togglePlaying: () => setIsWanted(!isPlaying) };
}
