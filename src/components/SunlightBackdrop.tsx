import React from "react";

/**
 * Site-wide natural light: a warm sun glow from the upper right, slow drifting light
 * rays, a cool sky fill from the left and warm light bouncing up from the ground.
 * Pure CSS (no images), fixed behind all content, disabled motion for reduced-motion users.
 */
export const SunlightBackdrop: React.FC = () => (
  <div aria-hidden="true" className="sunlight-backdrop">
    <div className="sunlight-sky" />
    <div className="sunlight-glow" />
    <div className="sunlight-rays" />
    <div className="sunlight-bounce" />
  </div>
);
