"use client";

import React, { useEffect, useState } from 'react';
import { StickyCanvasProps } from './types';
import StickyNote from './StickyNote';

export const StickyCanvas: React.FC<StickyCanvasProps> = ({
    notes,
    children,
    zIndex = 9998,
    debug = false,
    className = '',
    style = {},
}) => {
    const [containerHeight, setContainerHeight] = useState<number>(0);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const updateHeight = () => {
            const main = document.querySelector('main');
            if (main) {
                setContainerHeight(main.scrollHeight);
            } else {
                const docHeight = Math.max(
                    document.body.scrollHeight,
                    document.body.offsetHeight,
                    document.documentElement.clientHeight,
                    document.documentElement.scrollHeight,
                    document.documentElement.offsetHeight
                );
                setContainerHeight(docHeight);
            }
        };

        const timeoutId = setTimeout(updateHeight, 100);
        updateHeight();

        const observer = new MutationObserver(updateHeight);
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['style', 'class'],
        });

        window.addEventListener('resize', updateHeight);

        return () => {
            clearTimeout(timeoutId);
            observer.disconnect();
            window.removeEventListener('resize', updateHeight);
        };
    }, []);

    return (
        <div
            className={`sticky-canvas-container ${className}`}
            style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: '100%',
                height: containerHeight > 0 ? `${containerHeight}px` : '100vh',
                zIndex,
                minHeight: '100vh',
                pointerEvents: 'none',
                ...style,
            }}
        >
            {notes && notes.map((note, index) => (
                <StickyNote
                    key={note.id}
                    {...note}
                    delay={note.delay ?? index * 0.1}
                    showDebug={debug || note.showDebug}
                />
            ))}
            {children}
        </div>
    );
};

export default StickyCanvas;
