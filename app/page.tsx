"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";

const wishes = [
  {
    eyebrow: "Ngày của em",
    title: "Chúc mừng sinh nhật, em.",
    text: "Mong hôm nay có món em thích, người em muốn gặp và thật nhiều tiếng cười.",
    accent: "Tuổi mới vui vẻ nhé!",
  },
  {
    eyebrow: "Công việc",
    title: "Công việc thuận lợi, tan ca đúng giờ.",
    text: "Mong những cố gắng của em được nhìn thấy và ngày bận rộn vẫn có lúc nghỉ ngơi.",
    accent: "Làm tốt, nghỉ cũng tốt!",
  },
  {
    eyebrow: "Cuộc sống",
    title: "Cứ sống theo nhịp em thích.",
    text: "Vui thì cười, mệt thì nghỉ. Không thích thì nói không — vậy là đủ.",
    accent: "Không cần lúc nào cũng phải ổn.",
  },
  {
    eyebrow: "Điều anh muốn nói",
    title: "Gặp em, anh muốn học cách mở lòng.",
    text: "Anh nói đùa dễ hơn nói thật lòng. Nhưng với em, anh muốn tập nói rõ hơn và nghe kỹ hơn.",
    accent: "Bắt đầu bằng sự thành thật.",
  },
  {
    eyebrow: "Một lời chúc",
    title: "Tuổi mới: nhiều vui, ít nghĩ.",
    text: "Nhiều sức khỏe, thêm trải nghiệm hay và thật nhiều ngày dễ chịu.",
    accent: "Happy birthday, em! ♥",
  },
];

const chapterNames = ["Sinh nhật", "Công việc", "Cuộc sống", "Mở lòng", "Tuổi mới"];

const petals = Array.from({ length: 20 }, (_, index) => ({
  left: `${(index * 43 + 7) % 100}%`,
  delay: `${-((index * 1.17) % 13)}s`,
  duration: `${14 + (index % 7) * 1.65}s`,
  size: `${9 + (index % 6) * 2.4}px`,
  drift: `${-70 + (index * 31) % 140}px`,
}));

const fallingRoses = [
  { left: "4%", delay: "-3s", duration: "24s", size: "54px", drift: "90px" },
  { left: "16%", delay: "-17s", duration: "29s", size: "38px", drift: "-45px" },
  { left: "31%", delay: "-9s", duration: "26s", size: "46px", drift: "70px" },
  { left: "47%", delay: "-22s", duration: "32s", size: "34px", drift: "-80px" },
  { left: "64%", delay: "-12s", duration: "27s", size: "50px", drift: "65px" },
  { left: "78%", delay: "-5s", duration: "30s", size: "40px", drift: "-55px" },
  { left: "91%", delay: "-20s", duration: "25s", size: "58px", drift: "-95px" },
];

function StarField({ active }: { active: boolean }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.z = 7;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    const compact = window.innerWidth < 640;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, compact ? 1.25 : 1.7));
    mount.appendChild(renderer.domElement);

    const geometry = new THREE.BufferGeometry();
    const starCount = compact ? 700 : 1200;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const radius = 4 + Math.random() * 12;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const stars = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({ color: 0xf5d79b, size: 0.025, transparent: true, opacity: 0.72 })
    );
    scene.add(stars);

    const dustGeometry = new THREE.BufferGeometry();
    const dustCount = compact ? 90 : 180;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustColors = new Float32Array(dustCount * 3);
    const palette = [new THREE.Color(0xff7188), new THREE.Color(0x8d78d7), new THREE.Color(0xe8b86d)];
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 15;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 7;
      const color = palette[i % palette.length];
      dustColors[i * 3] = color.r;
      dustColors[i * 3 + 1] = color.g;
      dustColors[i * 3 + 2] = color.b;
    }
    dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    dustGeometry.setAttribute("color", new THREE.BufferAttribute(dustColors, 3));
    const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    scene.add(dust);

    const ringGroup = new THREE.Group();
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xff8a9d,
      transparent: true,
      opacity: compact ? 0.035 : 0.13,
      wireframe: true,
    });
    const ring = new THREE.Mesh(new THREE.TorusKnotGeometry(2.55, 0.015, 180, 8, 2, 5), ringMaterial);
    const ringTwo = new THREE.Mesh(
      new THREE.TorusGeometry(3.65, 0.008, 8, 180),
      new THREE.MeshBasicMaterial({ color: 0xe8b86d, transparent: true, opacity: compact ? 0.045 : 0.18 })
    );
    ringTwo.rotation.x = Math.PI / 2.7;
    ringGroup.add(ring, ringTwo);
    scene.add(ringGroup);

    const resize = () => {
      const { clientWidth, clientHeight } = mount;
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight, false);
    };
    resize();
    window.addEventListener("resize", resize);

    const pointer = new THREE.Vector2();
    const handlePointer = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", handlePointer, { passive: true });

    let frame = 0;
    const clock = new THREE.Clock();
    const render = () => {
      const t = clock.getElapsedTime();
      stars.rotation.y = t * 0.018;
      stars.rotation.x = Math.sin(t * 0.08) * 0.06;
      dust.rotation.y = -t * 0.035;
      dust.position.y = Math.sin(t * 0.35) * 0.12;
      ringGroup.rotation.z = t * 0.035;
      ringGroup.rotation.y = t * 0.025;
      ringGroup.scale.setScalar(active ? 1 : 0.72 + Math.sin(t) * 0.025);
      camera.position.x += (pointer.x * 0.22 - camera.position.x) * 0.025;
      camera.position.y += (-pointer.y * 0.14 - camera.position.y) * 0.025;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointer);
      geometry.dispose();
      dustGeometry.dispose();
      ring.geometry.dispose();
      ringTwo.geometry.dispose();
      (stars.material as THREE.Material).dispose();
      (dust.material as THREE.Material).dispose();
      ringMaterial.dispose();
      (ringTwo.material as THREE.Material).dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [active]);

  return <div className="star-field" ref={mountRef} aria-hidden="true" />;
}

function FloatingPetals() {
  return (
    <div className="petal-field" aria-hidden="true">
      {petals.map((petal, index) => (
        <i
          key={index}
          className={index % 7 === 0 ? "hydrangea-petal" : "rose-petal"}
          style={{
            "--left": petal.left,
            "--delay": petal.delay,
            "--duration": petal.duration,
            "--size": petal.size,
            "--drift": petal.drift,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

function FallingRoses() {
  return (
    <div className="rose-field" aria-hidden="true">
      {fallingRoses.map((rose, index) => (
        <i key={index} style={{
          "--left": rose.left,
          "--delay": rose.delay,
          "--duration": rose.duration,
          "--size": rose.size,
          "--drift": rose.drift,
        } as React.CSSProperties} />
      ))}
    </div>
  );
}

export default function Home() {
  const [opened, setOpened] = useState(false);
  const [slide, setSlide] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [burst, setBurst] = useState(0);
  const touchStartRef = useRef<number | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const goTo = useCallback((next: number, dir: "next" | "prev" = "next") => {
    setDirection(dir);
    setSlide((next + wishes.length) % wishes.length);
  }, []);

  useEffect(() => {
    if (!opened) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") goTo(slide + 1, "next");
      if (event.key === "ArrowLeft") goTo(slide - 1, "prev");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, opened, slide]);

  useEffect(() => {
    if (!opened || window.innerWidth > 640) return;
    tabRefs.current[slide]?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [opened, slide]);

  const openGift = () => {
    setOpened(true);
    setBurst((value) => value + 1);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--pointer-x", `${event.clientX}px`);
    event.currentTarget.style.setProperty("--pointer-y", `${event.clientY}px`);
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    const start = touchStartRef.current;
    if (start === null) return;
    const distance = event.changedTouches[0].clientX - start;
    if (Math.abs(distance) > 45) goTo(slide + (distance < 0 ? 1 : -1), distance < 0 ? "next" : "prev");
    touchStartRef.current = null;
  };

  return (
    <main className={`birthday-app ${opened ? "is-open" : ""}`} onPointerMove={handlePointerMove}>
      <StarField active={opened} />
      <div className="cursor-glow" aria-hidden="true" />
      <div className="floral-scene" aria-hidden="true" />
      <FloatingPetals />
      <FallingRoses />
      <div className="aurora aurora-one" aria-hidden="true" />
      <div className="aurora aurora-two" aria-hidden="true" />

      <header className="topbar">
        <a className="brand" href="#top" aria-label="Trang đầu">
          <span className="brand-mark">✦</span>
          <span>gửi em</span>
        </a>
        <span className="date">AUG · 2026</span>
      </header>

      {!opened ? (
        <section className="intro" id="top">
          <div className="intro-ornament" aria-hidden="true"><span>✦</span><i /><span>✦</span></div>
          <p className="kicker">12 · 08 · một ngày rất đặc biệt</p>
          <h1>
            Một khu vườn nhỏ
            <span>dành riêng cho em - THU HÀO.</span>
          </h1>
          <p className="intro-copy">Không gói bằng giấy, không thắt bằng nơ — chỉ có hoa và vài điều chân thành anh đã để dành cho ngày đặc biệt của em.</p>
          <button className="gift-button" onClick={openGift} type="button">
            <span className="gift-icon" aria-hidden="true">♡</span>
            <span>Mở món quà</span>
          </button>
          <div className="scroll-note"><span /> Chạm để khu vườn thức giấc <span /></div>
        </section>
      ) : (
        <section className="wish-stage" aria-label="Những lời chúc sinh nhật">
          <nav className="story-tabs" aria-label="Các phần lời chúc">
            {chapterNames.map((name, index) => (
              <button ref={(node) => { tabRefs.current[index] = node; }} type="button" key={name} className={index === slide ? "active" : ""} onClick={() => goTo(index, index > slide ? "next" : "prev")} aria-current={index === slide ? "step" : undefined}>
                <span>{String(index + 1).padStart(2, "0")}</span>{name}
              </button>
            ))}
          </nav>
          <div className="wish-shell" onTouchStart={(event) => { touchStartRef.current = event.touches[0].clientX; }} onTouchEnd={handleTouchEnd}>
            <div className="wish-counter" aria-hidden="true"><b>{String(slide + 1).padStart(2, "0")}</b><span>/</span><small>{String(wishes.length).padStart(2, "0")}</small></div>
            <div className="wish-number" aria-hidden="true">0{slide + 1}</div>
            <article className={`wish-card ${direction}`} key={slide} aria-live="polite">
              <div className="tiny-bloom" aria-hidden="true"><i /><b>✦</b><i /></div>
              <p className="wish-eyebrow">{wishes[slide].eyebrow}</p>
              <h1>{wishes[slide].title}</h1>
              <p className="wish-text">{wishes[slide].text}</p>
              <div className="wish-accent">
                <span aria-hidden="true">♥</span>
                <em>{wishes[slide].accent}</em>
              </div>
            </article>

            <div className="chapter-progress" aria-hidden="true">
              <span style={{ width: `${((slide + 1) / wishes.length) * 100}%` }} />
            </div>

            <div className="wish-controls">
              <button type="button" onClick={() => goTo(slide - 1, "prev")} aria-label="Lời chúc trước">←</button>
              <div className="dots" aria-label={`Lời chúc ${slide + 1} trên ${wishes.length}`}>
                {wishes.map((wish, index) => (
                  <button
                    type="button"
                    key={wish.title}
                    className={index === slide ? "active" : ""}
                    onClick={() => goTo(index, index > slide ? "next" : "prev")}
                    aria-label={`Xem lời chúc ${index + 1}`}
                    aria-current={index === slide ? "true" : undefined}
                  />
                ))}
              </div>
              <button type="button" onClick={() => goTo(slide + 1, "next")} aria-label="Lời chúc tiếp theo">→</button>
            </div>
            <p className="swipe-hint">Vuốt hoặc dùng phím mũi tên để xem tiếp</p>
          </div>
          <button className="replay" type="button" onClick={() => setOpened(false)}>↺ xem lại từ đầu</button>
        </section>
      )}

      {burst > 0 && (
        <div className="confetti" key={burst} aria-hidden="true">
          {Array.from({ length: 32 }, (_, index) => (
            <i key={index} style={{ "--i": index } as React.CSSProperties} />
          ))}
        </div>
      )}

      <footer>
        <span>TẶNG</span><b>♥</b><span>CHO EM - THU HÀO</span>
      </footer>
    </main>
  );
}
