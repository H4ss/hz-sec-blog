'use client';

import { useEffect, useMemo, useState } from 'react';
import Particles, { initParticlesEngine } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';

export default function ParticleBackground() {
    const [init, setInit] = useState(false);

    useEffect(() => {
        initParticlesEngine(async (engine) => {
            await loadSlim(engine);
        }).then(() => {
            setInit(true);
        });
    }, []);

    const options = useMemo(
        () => ({
            fullScreen: {
                enable: true,
                zIndex: -1,
            },
            background: {
                color: {
                    value: 'transparent',
                },
            },
            fpsLimit: 60,
            particles: {
                color: {
                    value: ['#dc2626', '#991b1b', '#7f1d1d', '#450a0a'],
                },
                links: {
                    color: '#dc2626',
                    distance: 160,
                    enable: true,
                    opacity: 0.2,
                    width: 1.2,
                },
                move: {
                    enable: true,
                    speed: 0.6,
                    direction: 'none',
                    random: true,
                    straight: false,
                    outModes: {
                        default: 'out',
                    },
                },
                number: {
                    density: {
                        enable: true,
                        area: 900,
                    },
                    value: 85,
                },
                opacity: {
                    value: { min: 0.15, max: 0.5 },
                    animation: {
                        enable: true,
                        speed: 0.6,
                        minimumValue: 0.15,
                    },
                },
                shape: {
                    type: 'circle',
                },
                size: {
                    value: { min: 1, max: 3.5 },
                },
            },
            interactivity: {
                events: {
                    onHover: {
                        enable: true,
                        mode: 'grab',
                    },
                },
                modes: {
                    grab: {
                        distance: 160,
                        links: {
                            opacity: 0.35,
                            color: '#ef4444',
                        },
                    },
                },
            },
            detectRetina: true,
        }),
        []
    );

    if (!init) return null;

    return <Particles id="tsparticles" options={options} />;
}
