import { useState, type SyntheticEvent } from "react";

export const useDisplayProfile = (initialState: boolean, callback = () => {}) => {
  const [showProfile, setShowProfile] = useState(initialState);

  const onClick = (e: SyntheticEvent) => {
    e.preventDefault();
    setShowProfile((open) => !open);
    callback();
  };

  return {
    onClick,
    showProfile,
    setShowProfile,
  };
};
