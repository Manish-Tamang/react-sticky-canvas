import React from 'react';

export type StickyNoteColor = 'yellow' | 'green' | 'pink' | 'blue' | 'purple' | 'orange' | (string & {});

export interface StickyNotePosition {
    x: number;
    y: number;
    rotation: number;
}

export interface StickyNoteProps {
    id: string;
    text?: string;
    content?: React.ReactNode;
    color: StickyNoteColor;
    initialX: number;
    initialY: number;
    initialRotation?: number;
    width?: number;
    height?: number;
    mobileWidth?: number;
    mobileHeight?: number;
    mobileX?: number;
    mobileY?: number;
    delay?: number;
    onPositionChange?: (id: string, x: number, y: number) => void;
    showDebug?: boolean;
    locked?: boolean;
    className?: string;
}

export interface StickyNoteConfig extends StickyNoteProps { }

export interface StickyCanvasProps {
    notes?: StickyNoteConfig[];
    children?: React.ReactNode;
    zIndex?: number;
    debug?: boolean;
    className?: string;
    style?: React.CSSProperties;
}
