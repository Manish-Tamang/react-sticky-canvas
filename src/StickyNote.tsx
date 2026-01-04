"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { StickyNoteProps, StickyNoteColor } from './types';

const colorClasses: Record<StickyNoteColor, string> = {
    yellow: '#FBFF94',
    green: '#B8FFC6',
    pink: '#FFCDD5',
    blue: '#94E6FF',
    purple: '#CDA3FF',
    orange: '#FFE5A3',
};

export const StickyNote: React.FC<StickyNoteProps> = ({
    id,
    text,
    content,
    color,
    initialX,
    initialY,
    initialRotation = 0,
    width = 120,
    height = 120,
    mobileWidth,
    mobileHeight,
    mobileX,
    mobileY,
    delay = 0,
    onPositionChange,
    showDebug = false,
    locked = false,
    className = '',
}) => {
    const [isMobile, setIsMobile] = useState(false);
    const [position, setPosition] = useState<{ x: number; y: number; rotation: number }>({
        x: initialX,
        y: initialY,
        rotation: initialRotation,
    });
    const [dragging, setDragging] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [hovered, setHovered] = useState(false);

    // Detect mobile and adjust initial position
    useEffect(() => {
        const checkMobile = () => {
            if (typeof window === 'undefined') return;
            const mobile = window.innerWidth < 768;
            setIsMobile(mobile);

            if (mobile && (mobileX !== undefined || mobileY !== undefined)) {
                setPosition(prev => ({
                    ...prev,
                    x: mobileX !== undefined ? mobileX : prev.x,
                    y: mobileY !== undefined ? mobileY : prev.y,
                }));
            } else if (!mobile) {
                setPosition(prev => ({
                    ...prev,
                    x: initialX,
                    y: initialY,
                }));
            }
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, [initialX, initialY, mobileX, mobileY]);

    // Load position from localStorage on mount
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const saved = localStorage.getItem(`sticky-note-${id}`);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setPosition(parsed);
            } catch (e) {
                // Invalid saved data, use initial position
            }
        }
    }, [id]);

    // Save position to localStorage when it changes
    useEffect(() => {
        if (typeof window === 'undefined') return;
        if (!dragging) {
            localStorage.setItem(`sticky-note-${id}`, JSON.stringify(position));
            onPositionChange?.(id, position.x, position.y);
        }
    }, [position, dragging, id, onPositionChange]);

    const handleStart = useCallback((clientX: number, clientY: number) => {
        if (locked) return;

        const scrollX = window.scrollX || window.pageXOffset;
        const scrollY = window.scrollY || window.pageYOffset;
        const pageX = clientX + scrollX;
        const pageY = clientY + scrollY;

        setDragging(true);
        setDragOffset({
            x: pageX - position.x,
            y: pageY - position.y,
        });
    }, [position, locked]);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        if (locked) return;
        e.preventDefault();
        handleStart(e.clientX, e.clientY);
    }, [handleStart, locked]);

    const handleTouchStart = useCallback((e: React.TouchEvent) => {
        if (locked) return;
        const touch = e.touches[0];
        if (touch) {
            handleStart(touch.clientX, touch.clientY);
        }
    }, [handleStart, locked]);

    const handleMove = useCallback((clientX: number, clientY: number) => {
        if (!dragging || locked) return;

        const scrollX = window.scrollX || window.pageXOffset;
        const scrollY = window.scrollY || window.pageYOffset;
        const pageX = clientX + scrollX;
        const pageY = clientY + scrollY;

        setPosition((prev) => ({
            ...prev,
            x: pageX - dragOffset.x,
            y: pageY - dragOffset.y,
        }));
    }, [dragging, dragOffset, locked]);

    const handleMouseMove = useCallback((e: MouseEvent) => {
        handleMove(e.clientX, e.clientY);
    }, [handleMove]);

    const handleTouchMove = useCallback((e: TouchEvent) => {
        if (!dragging) return;
        const touch = e.touches[0];
        if (touch) {
            handleMove(touch.clientX, touch.clientY);
        }
    }, [dragging, handleMove]);

    const handleMouseUp = useCallback(() => {
        setDragging(false);
    }, []);

    useEffect(() => {
        if (dragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            window.addEventListener('touchmove', handleTouchMove, { passive: false });
            window.addEventListener('touchend', handleMouseUp);
            return () => {
                window.removeEventListener('mousemove', handleMouseMove);
                window.removeEventListener('mouseup', handleMouseUp);
                window.removeEventListener('touchmove', handleTouchMove);
                window.removeEventListener('touchend', handleMouseUp);
            };
        }
    }, [dragging, handleMouseMove, handleMouseUp, handleTouchMove]);

    const hoverRotation = hovered && !dragging && !locked ? position.rotation + (color === 'green' ? 8 : -5) : position.rotation;

    const displayContent = content || (
        <p style={{
            fontSize: isMobile ? '14px' : '18px',
            fontWeight: 500,
            lineHeight: '1.2',
            textAlign: 'center',
            margin: 0,
            fontFamily: 'inherit'
        }}>
            {text}
        </p>
    );

    const noteWidth = isMobile && mobileWidth !== undefined ? mobileWidth : width;
    const noteHeight = isMobile && mobileHeight !== undefined ? mobileHeight : height;

    return (
        <>
            <motion.div
                className={`sticky-note ${className}`}
                style={{
                    position: 'absolute',
                    pointerEvents: 'auto',
                    cursor: locked ? 'default' : 'move',
                    touchAction: 'none',
                    backgroundColor: (colorClasses as any)[color] || color,
                    left: `${position.x}px`,
                    top: `${position.y}px`,
                    width: `${noteWidth}px`,
                    height: `${noteHeight}px`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 10px rgba(150, 150, 180, 0.3), 0 2px 4px rgba(100, 100, 120, 0.2)',
                    borderRadius: '0px',
                    padding: isMobile ? '8px' : '12px',
                    zIndex: dragging ? 1000 : 1,
                }}
                initial={{
                    opacity: 0,
                    scale: 0.5,
                    rotate: position.rotation - 20,
                    y: 50
                }}
                animate={{
                    opacity: 1,
                    scale: 1,
                    rotate: dragging ? position.rotation : hoverRotation,
                    x: 0, // motion handles left/top via style but we can animate these too if we wanted
                    y: 0
                }}
                transition={{
                    type: "spring",
                    stiffness: 200,
                    damping: 15,
                    delay,
                }}
                whileHover={!locked ? {
                    scale: 1.05,
                    transition: { duration: 0.2 }
                } : {}}
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
            >
                <div style={{ height: '100%', width: '100%', display: 'flex', alignItems: 'center', justifyItems: 'center' }}>
                    {displayContent}
                </div>
            </motion.div>

            {showDebug && (
                <div
                    style={{
                        position: 'absolute',
                        pointerEvents: 'none',
                        zIndex: 10000,
                        backgroundColor: 'rgba(0,0,0,0.8)',
                        color: 'white',
                        fontSize: '10px',
                        fontFamily: 'monospace',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                        whiteSpace: 'nowrap',
                        left: `${position.x}px`,
                        top: `${position.y + noteHeight + 5}px`,
                    }}
                >
                    <div style={{ fontWeight: 'bold', marginBottom: '2px' }}>ID: {id}</div>
                    <div>X: {Math.round(position.x)}</div>
                    <div>Y: {Math.round(position.y)}</div>
                    <div>Rot: {Math.round(position.rotation)}°</div>
                    {locked && <div style={{ color: '#ff4d4d' }}>LOCKED</div>}
                </div>
            )}
        </>
    );
};

export default StickyNote;
