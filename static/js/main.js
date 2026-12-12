(() => {
  const $ = (selector) => document.querySelector(selector);
  const loader = $("#loader");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.addEventListener("load", () => {
    setTimeout(() => {
      loader.classList.add("done");
      if (!reducedMotion && window.gsap) {
        gsap.from(".hero-copy > *", { y: 35, opacity: 0, duration: 1, stagger: .13, ease: "power3.out", delay: .15 });
      }
    }, 900);
  });

  // GSAP reveal khi cuộn đến từng khu vực.
  if (!reducedMotion && window.gsap) {
    gsap.utils.toArray(".reveal").forEach((element) => {
      if (element.closest(".hero")) return;
      gsap.from(element, {
        y: 35, opacity: 0, duration: 1, ease: "power3.out",
        scrollTrigger: undefined,
        // Kích hoạt đơn giản bằng IntersectionObserver ở bên dưới.
        paused: true
      });
    });
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      if (!reducedMotion && window.gsap) {
        gsap.fromTo(entry.target, { y: 28, opacity: 0 }, {
          y: 0, opacity: 1, duration: .9, ease: "power3.out", clearProps: "transform"
        });
      } else {
        entry.target.style.opacity = 1;
      }
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: .15 });
  document.querySelectorAll(".story .reveal, .celebrate .reveal, .wish-card.reveal").forEach(el => revealObserver.observe(el));

  // Ánh sáng nhẹ đi theo con trỏ.
  const glow = $("#cursorGlow");
  window.addEventListener("pointermove", (event) => {
    if (glow) {
      glow.style.left = `${event.clientX}px`;
      glow.style.top = `${event.clientY}px`;
    }
  }, { passive: true });

  // Three.js: không gian hạt vàng 3D.
  const canvas = $("#space-canvas");
  if (canvas && window.THREE && !reducedMotion) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, .1, 1000);
    camera.position.z = 85;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(innerWidth, innerHeight);

    const count = 900;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - .5) * 180;
      positions[i * 3 + 1] = (Math.random() - .5) * 110;
      positions[i * 3 + 2] = (Math.random() - .5) * 100;
      const gold = .55 + Math.random() * .45;
      colors[i * 3] = gold;
      colors[i * 3 + 1] = gold * .78;
      colors[i * 3 + 2] = gold * .42;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({
      size: .42, vertexColors: true, transparent: true, opacity: .8,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    let pointerX = 0, pointerY = 0;
    window.addEventListener("pointermove", e => {
      pointerX = (e.clientX / innerWidth - .5) * 2;
      pointerY = (e.clientY / innerHeight - .5) * 2;
    }, { passive: true });

    let frame;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      particles.rotation.y += .00055;
      particles.rotation.x += .00018;
      particles.position.x += (pointerX * 2 - particles.position.x) * .008;
      particles.position.y += (-pointerY * 2 - particles.position.y) * .008;
      renderer.render(scene, camera);
    };
    animate();

    window.addEventListener("resize", () => {
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(frame);
      else animate();
    });
  }

  // Âm thanh tạo trực tiếp bằng Web Audio API, không dùng nhạc có bản quyền.
  let audioContext = null;
  let masterGain = null;
  let musicTimer = null;
  let noteIndex = 0;
  const soundButton = $("#soundToggle");
  const soundLabel = $("#soundLabel");
  const notes = [261.63, 329.63, 392.00, 493.88, 392.00, 329.63, 293.66, 392.00];

  function playTone(frequency, duration = .35, type = "sine", volume = .07) {
    if (!audioContext || !masterGain) return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, audioContext.currentTime + .025);
    gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(masterGain);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration + .03);
  }

  function startMusic() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      soundLabel.textContent = "AUDIO UNAVAILABLE";
      return;
    }
    audioContext = audioContext || new AudioCtx();
    audioContext.resume();
    masterGain = masterGain || audioContext.createGain();
    masterGain.gain.value = .45;
    masterGain.connect(audioContext.destination);
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = setInterval(() => {
      playTone(notes[noteIndex % notes.length], .48, "sine", .035);
      if (noteIndex % 2 === 0) playTone(notes[(noteIndex + 2) % notes.length] * 2, .25, "triangle", .012);
      noteIndex++;
    }, 520);
    soundButton.classList.add("playing");
    soundButton.setAttribute("aria-pressed", "true");
    soundLabel.textContent = "SOUND ON";
  }

  function stopMusic() {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
    if (masterGain && audioContext) masterGain.gain.setTargetAtTime(.0001, audioContext.currentTime, .08);
    soundButton.classList.remove("playing");
    soundButton.setAttribute("aria-pressed", "false");
    soundLabel.textContent = "SOUND OFF";
  }

  soundButton.addEventListener("click", () => {
    if (musicTimer) stopMusic();
    else startMusic();
  });

  // Tắt nến, phát âm báo và tạo lời chúc.
  const wishButton = $("#wishButton");
  const flame = $("#flame");
  const feedback = $("#wishFeedback");
  let wished = false;
  wishButton.addEventListener("click", () => {
    if (wished) {
      feedback.textContent = "Điều ước đẹp nhất là điều bạn luôn nỗ lực thực hiện. ✦";
      return;
    }
    wished = true;
    flame.style.transition = "opacity .5s, transform .5s";
    flame.style.opacity = "0";
    flame.style.transform = "translateY(-18px) scale(.3)";
    feedback.textContent = "Điều ước đã được gửi đến vũ trụ. ✨";
    if (!audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        audioContext = new AudioCtx();
        masterGain = audioContext.createGain();
        masterGain.connect(audioContext.destination);
      }
    }
    if (audioContext) {
      audioContext.resume();
      playTone(660, .18, "sine", .09);
      setTimeout(() => playTone(880, .32, "sine", .07), 140);
    }
    if (window.gsap && !reducedMotion) {
      gsap.fromTo(".cake-scene", { scale: 1 }, { scale: 1.06, duration: .35, yoyo: true, repeat: 1 });
    }
  });

  // Điều hướng cuộn mượt cho trình duyệt không hỗ trợ CSS smooth.
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const target = document.querySelector(link.getAttribute("href"));
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      }
    });
  });
})();
