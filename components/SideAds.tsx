"use client";

import React from "react";

/**
 * SideAds — Professional sticky ad banners for left & right gutters.
 * 
 * These ads only appear on wide screens (≥1400px) where there's natural
 * empty space beside the main content. They use position:fixed so they
 * stay visible while scrolling without affecting layout.
 * 
 * To integrate real ads (e.g., Google AdSense), replace the placeholder
 * content inside each AdSlot with your ad script/component.
 */

interface AdSlotProps {
  position: "left" | "right";
  slotId?: string;
}

function AdSlot({ position, slotId }: AdSlotProps) {
  return (
    <div
      className={`ad-slot ad-slot--${position}`}
      data-ad-slot={slotId || `side-${position}`}
    >
      {/* Outer container with glassmorphism border */}
      <div className="ad-slot__inner">
        {/* "Ad" label — required for transparency */}
        <span className="ad-slot__label">Ad</span>

        {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
            PLACEHOLDER — Replace with your real ad code below.
            
            Google AdSense example:
            ins className="adsbygoogle"
              style={{ display: "block", width: "160px", height: "600px" }}
              data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
              data-ad-slot="XXXXXXXXXX"
              data-ad-format="vertical"
            
            Then add script to layout.tsx head section.
            ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        <div className="ad-slot__placeholder">
          <div className="ad-slot__placeholder-icon">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M9 9h6v6H9z" />
              <path d="M9 1v2M15 1v2M9 21v2M15 21v2M1 9h2M1 15h2M21 9h2M21 15h2" />
            </svg>
          </div>
          <span className="ad-slot__placeholder-size">160 × 600</span>
          <span className="ad-slot__placeholder-text">Ad Space</span>
        </div>
      </div>
    </div>
  );
}

export function SideAds() {
  return (
    <>
      <AdSlot position="left" slotId="sidebar-left-160x600" />
      <AdSlot position="right" slotId="sidebar-right-160x600" />
    </>
  );
}

export default SideAds;
