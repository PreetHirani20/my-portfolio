(function() {
    'use strict';
    
    // Disable scroll during load
    document.body.style.overflow = 'hidden';
    const hideLoader = () => {
        setTimeout(() => {
            const loader = document.getElementById('loading');
            if (loader) {
                loader.classList.add('hidden');
                setTimeout(() => {
                    document.body.style.overflow = '';
                    // re-trigger scroll update just in case
                    ScrollTrigger.refresh();
                }, 800);
            }
        }, 2500);
    };

    if (document.readyState === 'complete') {
        hideLoader();
    } else {
        window.addEventListener('load', hideLoader);
    }

    const EASE = 'power4.out';

    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);

    // SIMPLE DOT CURSOR (NO HOVER EFFECTS)
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }

    const dot = document.getElementById('cursorDot');
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (!isTouch && window.innerWidth > 768) {
        let mouseX = 0, mouseY = 0;
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            dot.style.left = mouseX + 'px';
            dot.style.top = mouseY + 'px';
        });

        document.addEventListener('mouseleave', () => dot.style.opacity = '0');
        document.addEventListener('mouseenter', () => dot.style.opacity = '1');
    } else {
        if(dot) dot.style.display = 'none';
    }

    gsap.registerPlugin(ScrollTrigger);

    // --- Premium Enhancements ---
    
    // 1. Scroll Progress Indicator
    const scrollProgress = document.getElementById('scroll-progress');
    if (scrollProgress) {
        gsap.to(scrollProgress, {
            width: '100%',
            ease: 'none',
            scrollTrigger: {
                trigger: document.body,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.1
            }
        });
    }

    // 2. Dynamic Footer Time (Mumbai)
    const timeSpan = document.getElementById('mumbai-time');
    if (timeSpan) {
        const updateTime = () => {
            const now = new Date();
            const options = { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true };
            timeSpan.innerText = now.toLocaleTimeString('en-US', options) + ' IST';
        };
        updateTime();
        setInterval(updateTime, 1000);
    }

    
    gsap.utils.toArray('.project-card').forEach((card, i) => {
        gsap.from(card, { scrollTrigger: { trigger: card, start: 'top 88%', toggleActions: 'play none none none' }, opacity: 0, y: 60, duration: 0.9, ease: EASE });
    });
    gsap.utils.toArray('.timeline-item').forEach((item, i) => {
        gsap.from(item, { scrollTrigger: { trigger: item, start: 'top 85%', toggleActions: 'play none none none' }, opacity: 0, x: -40, duration: 0.8, ease: EASE });
    });
    gsap.utils.toArray('.tech-orb').forEach((orb) => {
        gsap.from(orb, { 
            scrollTrigger: { trigger: orb, start: 'top 90%', toggleActions: 'play none none none' }, 
            opacity: 0, scale: 0.8, duration: 0.5, ease: EASE 
        });
    });
    gsap.utils.toArray('.arch-cap').forEach((cap, i) => {
        gsap.from(cap, { scrollTrigger: { trigger: cap, start: 'top 88%', toggleActions: 'play none none none' }, opacity: 0, x: -30, duration: 0.7, ease: EASE });
    });
    // PORTALS LOGIC (GSAP Flip)
    function setupPortal(projectId, overlayId, closeBtnId, heroId, contentInnerSelector) {
        const project = document.getElementById(projectId);
        const overlay = document.getElementById(overlayId);
        const closeBtn = document.getElementById(closeBtnId);
        const hero = document.getElementById(heroId);

        if (project && overlay && window.Flip) {
            project.addEventListener('click', () => {
                const contentInner = overlay.querySelector(contentInnerSelector || '.portal-content-inner');
                // Disable background scrolling
                document.body.style.overflow = 'hidden';

                overlay.classList.remove('hidden');

                const originalVisual = project.querySelector('.project-visual');
                if (!originalVisual) return;
                const state = Flip.getState(originalVisual);

                // Create placeholder
                const placeholder = document.createElement('div');
                placeholder.className = 'visual-placeholder';
                placeholder.style.width = originalVisual.offsetWidth + 'px';
                placeholder.style.height = originalVisual.offsetHeight + 'px';
                project.insertBefore(placeholder, originalVisual);

                hero.appendChild(originalVisual);

                originalVisual.style.position = 'absolute';
                originalVisual.style.inset = '0';
                originalVisual.style.width = '100%';
                originalVisual.style.height = '100%';
                originalVisual.style.borderRadius = '0';
                originalVisual.style.border = 'none';
                originalVisual.style.zIndex = '1';

                overlay.classList.add('active');

                Flip.from(state, {
                    duration: 0.8,
                    ease: 'power4.inOut',
                    absolute: true,
                    onComplete: () => {
                        if (contentInner) {
                            gsap.to(contentInner, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' });
                        }
                    }
                });
            });

            if (closeBtn) {
                closeBtn.addEventListener('click', () => {
                    const contentInner = overlay.querySelector(contentInnerSelector || '.portal-content-inner');
                    const completeClose = () => {
                        const visual = hero.querySelector('.project-visual');
                        if (!visual) return;
                        const state = Flip.getState(visual);

                        const placeholder = project.querySelector('.visual-placeholder');
                        if (placeholder) {
                            placeholder.replaceWith(visual);
                        } else {
                            project.appendChild(visual);
                        }

                        visual.style.position = '';
                        visual.style.inset = '';
                        visual.style.width = '';
                        visual.style.height = '';
                        visual.style.borderRadius = '';
                        visual.style.border = '';
                        visual.style.zIndex = '';

                        project.style.overflow = 'visible';
                        overlay.classList.remove('active');

                        Flip.from(state, {
                            duration: 0.8,
                            ease: 'power4.inOut',
                            absolute: false,
                            scale: true,
                            onComplete: () => {
                                project.style.overflow = '';
                                overlay.classList.add('hidden');
                                overlay.scrollTo(0, 0);
                                document.body.style.overflow = '';
                            }
                        });
                    };

                    if (contentInner) {
                        gsap.to(contentInner, { opacity: 0, y: 30, duration: 0.3, onComplete: completeClose });
                    } else {
                        completeClose();
                    }
                });
            }
        }
    }

    // Initialize Portals 1 through 6
    setupPortal('project-1', 'portal-overlay-1', 'closePortal1', 'portalHero1', '.portal-content-inner-1');
    setupPortal('project-2', 'portal-overlay-2', 'closePortal2', 'portalHero2', '.portal-content-inner');
    setupPortal('project-3', 'portal-overlay-3', 'closePortal3', 'portalHero3', '.portal-content-inner-3');
    setupPortal('project-4', 'portal-overlay-4', 'closePortal4', 'portalHero4', '.portal-content-inner-4');
    setupPortal('project-5', 'portal-overlay-5', 'closePortal5', 'portalHero5', '.portal-content-inner-5');
    setupPortal('project-6', 'portal-overlay-6', 'closePortal6', 'portalHero6', '.portal-content-inner-6');

    // SEE MORE PROJECTS BUTTON LOGIC
    const seeMoreBtn = document.getElementById('seeMoreBtn');
    const hiddenProjects = document.querySelectorAll('.project-card.hidden-project');
    if (seeMoreBtn) {
        seeMoreBtn.addEventListener('click', () => {
            hiddenProjects.forEach(p => {
                p.classList.remove('hidden-project');
                gsap.fromTo(p, {opacity: 0, y: 30}, {opacity: 1, y: 0, duration: 0.6});
            });
            seeMoreBtn.style.display = 'none';
            // Wait slightly for layout to settle then refresh scroll triggers
            setTimeout(() => {
                ScrollTrigger.refresh();
            }, 100);
        });
    }

})();
