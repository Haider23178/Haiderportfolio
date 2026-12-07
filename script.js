document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Current year
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // Mobile navigation
  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const opened = navLinks.classList.toggle("show");
      menuToggle.setAttribute("aria-expanded", String(opened));
      menuToggle.setAttribute("aria-label", opened ? "Close navigation" : "Open navigation");
      const icon = $("i", menuToggle);
      if (icon) icon.className = opened ? "fa-solid fa-xmark" : "fa-solid fa-bars";
    });
    $$("a", navLinks).forEach(link => link.addEventListener("click", () => {
      navLinks.classList.remove("show");
      menuToggle.setAttribute("aria-expanded", "false");
      const icon = $("i", menuToggle);
      if (icon) icon.className = "fa-solid fa-bars";
    }));
  }

  // Cursor glow
  const glow = $(".cursor-glow");
  if (glow && matchMedia("(pointer:fine)").matches) {
    document.addEventListener("mousemove", event => {
      glow.style.left = `${event.clientX}px`;
      glow.style.top = `${event.clientY}px`;
    });
  } else if (glow) glow.style.display = "none";

  // Typing effect
  const typing = $(".typing-text");
  if (typing) {
    const words = ["Web Developer.", "Software Engineering Student.", "React Developer.", "Problem Solver."];
    let word = 0, index = 0, deleting = false;
    const type = () => {
      const current = words[word];
      index += deleting ? -1 : 1;
      typing.textContent = current.slice(0, index);
      let delay = deleting ? 42 : 78;
      if (!deleting && index === current.length) { deleting = true; delay = 1250; }
      else if (deleting && index === 0) { deleting = false; word = (word + 1) % words.length; delay = 350; }
      setTimeout(type, delay);
    };
    type();
  }

  // Scroll progress
  const progress = $("#scrollProgress");
  const updateProgress = () => {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
  };
  addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // Scroll reveal
  const revealItems = $$(".section-heading, .about-copy, .stat-card, .timeline-card, .skill-group, .feature-card, .project-card, .journey-card, .workflow > div, .empty-state, .github-panel, .contact-info, .contact-form");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => { item.classList.add("reveal"); observer.observe(item); });
  } else revealItems.forEach(item => item.classList.add("revealed"));

  // Active navigation link
  const sections = $$("main section[id]");
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          $$(".nav-links a").forEach(link => {
            link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
          });
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Subtle 3D tilt on project cards
  if (matchMedia("(pointer:fine)").matches) {
    $$(".project-card").forEach(card => {
      card.addEventListener("mousemove", event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) translateY(-5px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  // Contact form: opens user's email app; no backend or message storage.
  const contactForm = $("#contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", event => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;
      const data = new FormData(contactForm);
      const recipient = "your-email@example.com"; // Replace with your real email.
      if (recipient === "your-email@example.com") {
        $("#formNote").textContent = "Please replace your-email@example.com in script.js with your real email address before using this form.";
        return;
      }
      const subject = encodeURIComponent(String(data.get("subject")).trim());
      const body = encodeURIComponent(
        `Name: ${String(data.get("name")).trim()}\nEmail: ${String(data.get("email")).trim()}\n\n${String(data.get("message")).trim()}`
      );
      window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
      $("#formNote").textContent = "Your email application should open with the message prepared. Review it and press Send there.";
    });
  }

  // Three.js star universe
  const canvas = $("#universe-canvas");
  if (canvas && window.THREE && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 1200);
      camera.position.z = 100;
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.7));
      renderer.setSize(innerWidth, innerHeight);

      const count = 2600;
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const p = i * 3;
        positions[p] = (Math.random() - .5) * 700;
        positions[p + 1] = (Math.random() - .5) * 500;
        positions[p + 2] = (Math.random() - .5) * 550;
        const palette = Math.random();
        if (palette < .34) { colors[p] = .68; colors[p + 1] = .38; colors[p + 2] = 1; }
        else if (palette < .68) { colors[p] = .2; colors[p + 1] = .82; colors[p + 2] = 1; }
        else { colors[p] = .9; colors[p + 1] = .94; colors[p + 2] = 1; }
      }
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      const stars = new THREE.Points(geometry, new THREE.PointsMaterial({
        size: 1.45, vertexColors: true, transparent: true, opacity: .85, sizeAttenuation: true
      }));
      scene.add(stars);

      const nebula = new THREE.Mesh(
        new THREE.SphereGeometry(1, 32, 32),
        new THREE.MeshBasicMaterial({ color: 0x6525b5, transparent: true, opacity: .065, side: THREE.BackSide })
      );
      nebula.scale.set(250, 170, 140);
      nebula.position.set(-120, 55, -160);
      scene.add(nebula);

      let mouseX = 0, mouseY = 0;
      document.addEventListener("mousemove", event => {
        mouseX = (event.clientX / innerWidth - .5) * 2;
        mouseY = (event.clientY / innerHeight - .5) * 2;
      }, { passive: true });

      let frame;
      const clock = new THREE.Clock();
      const animate = () => {
        frame = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        stars.rotation.y = t * .012;
        stars.rotation.x = Math.sin(t * .12) * .025;
        nebula.rotation.y = t * .012;
        camera.position.x += (mouseX * 4 - camera.position.x) * .018;
        camera.position.y += (-mouseY * 4 - camera.position.y) * .018;
        camera.lookAt(scene.position);
        renderer.render(scene, camera);
      };
      animate();

      let resizeTimer;
      addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          camera.aspect = innerWidth / innerHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(innerWidth, innerHeight);
          renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.7));
        }, 120);
      });

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) cancelAnimationFrame(frame);
        else if (!document.hidden) animate();
      });
    } catch (error) {
      console.warn("The 3D background could not be initialized:", error);
    }
  }

  // GSAP intro (safe fallback if CDN is unavailable)
  if (window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.from(".navbar", { y: -30, opacity: 0, duration: .8, ease: "power3.out" });
    gsap.from(".hero-content > *", { y: 22, opacity: 0, duration: .7, stagger: .12, delay: .15, ease: "power3.out" });
    gsap.from(".hero-visual", { scale: .82, opacity: 0, duration: 1.1, delay: .35, ease: "power3.out" });
  }

  console.log("Haider Naeem portfolio initialized.");
});
