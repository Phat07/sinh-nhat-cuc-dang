"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";

const wishes = [
  {
    eyebrow: "01 · Gửi riêng em",
    title: "Chúc mừng sinh nhật, Cục Dàng!",
    text: "Hôm nay là ngày thế giới được tặng thêm một người thật đặc biệt. Mong nụ cười của em luôn trong veo, những điều em thương đều ở lại thật lâu.",
    accent: "Một ngày thật đẹp, cho một người thật đáng yêu.",
  },
  {
    eyebrow: "02 · Điều ước nhỏ",
    title: "Tuổi mới, rực rỡ theo cách của em",
    text: "Mong em luôn đủ dịu dàng với chính mình, đủ can đảm để chọn điều khiến em hạnh phúc, và đủ may mắn để mọi hành trình đều có người thương bên cạnh.",
    accent: "Cứ bước đi nhé — những điều tốt đẹp đang chờ.",
  },
  {
    eyebrow: "03 · Lời hứa",
    title: "Thêm một tuổi, thêm thật nhiều kỷ niệm",
    text: "Mong chúng ta sẽ còn cùng nhau thổi thật nhiều ngọn nến, kể thật nhiều câu chuyện, và biến những ngày bình thường thành những ngày đáng nhớ.",
    accent: "Cảm ơn em vì đã xuất hiện.",
  },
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    mount.appendChild(renderer.domElement);

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(1200 * 3);
    for (let i = 0; i < 1200; i++) {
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

    const ringGroup = new THREE.Group();
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xff8a9d,
      transparent: true,
      opacity: 0.13,
      wireframe: true,
    });
    const ring = new THREE.Mesh(new THREE.TorusKnotGeometry(2.55, 0.015, 180, 8, 2, 5), ringMaterial);
    const ringTwo = new THREE.Mesh(
      new THREE.TorusGeometry(3.65, 0.008, 8, 180),
      new THREE.MeshBasicMaterial({ color: 0xe8b86d, transparent: true, opacity: 0.18 })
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

    let frame = 0;
    const clock = new THREE.Clock();
    const render = () => {
      const t = clock.getElapsedTime();
      stars.rotation.y = t * 0.018;
      stars.rotation.x = Math.sin(t * 0.08) * 0.06;
      ringGroup.rotation.z = t * 0.035;
      ringGroup.rotation.y = t * 0.025;
      ringGroup.scale.setScalar(active ? 1 : 0.72 + Math.sin(t) * 0.025);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      geometry.dispose();
      ring.geometry.dispose();
      ringTwo.geometry.dispose();
      (stars.material as THREE.Material).dispose();
      ringMaterial.dispose();
      (ringTwo.material as THREE.Material).dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [active]);

  return <div className="star-field" ref={mountRef} aria-hidden="true" />;
}

export default function Home() {
  const [opened, setOpened] = useState(false);
  const [slide, setSlide] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [burst, setBurst] = useState(0);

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

  const openGift = () => {
    setOpened(true);
    setBurst((value) => value + 1);
  };

  return (
    <main className={`birthday-app ${opened ? "is-open" : ""}`}>
      <StarField active={opened} />
      <div className="aurora aurora-one" aria-hidden="true" />
      <div className="aurora aurora-two" aria-hidden="true" />

      <header className="topbar">
        <a className="brand" href="#top" aria-label="Trang đầu">
          <span className="brand-mark">✦</span>
          <span>for cục dàng</span>
        </a>
        <span className="date">AUG · 2026</span>
      </header>

      {!opened ? (
        <section className="intro" id="top">
          <p className="kicker">một điều bé xíu đang chờ em</p>
          <h1>
            Hôm nay là ngày
            <span>của Cục Dàng.</span>
          </h1>
          <p className="intro-copy">Có một món quà không gói bằng giấy — chỉ gói bằng những lời thật lòng.</p>
          <button className="gift-button" onClick={openGift} type="button">
            <span className="gift-icon" aria-hidden="true">♡</span>
            <span>Mở món quà</span>
          </button>
          <div className="scroll-note"><span /> Chạm để bắt đầu</div>
        </section>
      ) : (
        <section className="wish-stage" aria-label="Những lời chúc sinh nhật">
          <div className="wish-shell">
            <div className="wish-number" aria-hidden="true">0{slide + 1}</div>
            <article className={`wish-card ${direction}`} key={slide} aria-live="polite">
              <p className="wish-eyebrow">{wishes[slide].eyebrow}</p>
              <h1>{wishes[slide].title}</h1>
              <p className="wish-text">{wishes[slide].text}</p>
              <div className="wish-accent">
                <span aria-hidden="true">♥</span>
                <em>{wishes[slide].accent}</em>
              </div>
            </article>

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
        <span>made with</span><b>♥</b><span>just for EM - THU HÀO</span>
      </footer>
    </main>
  );
}
