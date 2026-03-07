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
                    distance: 150,
                    enable: true,
                    opacity: 0.12,
                    width: 1,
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
                        area: 1200,
                    },
                    value: 60,
                },
                opacity: {
                    value: { min: 0.1, max: 0.4 },
                    animation: {
                        enable: true,
                        speed: 0.5,
                        minimumValue: 0.1,
                    },
                },
                shape: {
                    type: 'circle',
                },
                size: {
                    value: { min: 1, max: 3 },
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
                        distance: 140,
                        links: {
                            opacity: 0.25,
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
