import * as THREE from 'three';

// 1. Relógio local em tempo real
function iniciarRelogio() {
  const el = document.getElementById('relogio');
  if (!el) return;
  const atualizar = () => {
    const agora = new Date();
    const h = String(agora.getHours()).padStart(2, '0');
    const m = String(agora.getMinutes()).padStart(2, '0');
    el.innerHTML = `${h}<span class="pisca">:</span>${m}`;
  };
  atualizar();
  setInterval(atualizar, 15000);
}

// 2. Alternador de moeda (350 MT / 5.000 Kz) e Simulador de Projeto
function iniciarInteracoes() {
  const botoesMoeda = document.querySelectorAll('.alternador button');
  const precoResumo = document.getElementById('preco-resumo');
  const fechoPreco = document.getElementById('fecho-preco');
  const inputProjeto = document.getElementById('input-projeto');
  const sufixoAlvo = document.getElementById('sufixo-alvo');
  const fechoDominio = document.getElementById('fecho-dominio');
  const cardsTipo = document.querySelectorAll('.entregavel');

  let moedaAtual = 'MT';
  let sufixoAtual = 'com';

  const atualizarDominio = () => {
    const raw = (inputProjeto?.value || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    const nome = raw || 'seunegocio';
    if (fechoDominio) {
      fechoDominio.textContent = `${nome}.${sufixoAtual}`;
    }
  };

  botoesMoeda.forEach((btn) => {
    btn.addEventListener('click', () => {
      botoesMoeda.forEach((b) => b.classList.remove('ativo'));
      btn.classList.add('ativo');
      moedaAtual = btn.dataset.moeda || 'MT';
      const valorTexto = moedaAtual === 'KZ' ? '5.000 Kz' : '350 MT';
      if (precoResumo) precoResumo.textContent = valorTexto;
      if (fechoPreco) fechoPreco.textContent = valorTexto;
    });
  });

  if (inputProjeto) {
    inputProjeto.addEventListener('input', atualizarDominio);
  }

  cardsTipo.forEach((card) => {
    card.addEventListener('click', () => {
      cardsTipo.forEach((c) => c.classList.remove('ativo'));
      card.classList.add('ativo');
      sufixoAtual = card.dataset.sufixo || 'com';
      if (sufixoAlvo) {
        sufixoAlvo.innerHTML = `<span class="ponto-aceso" id="ponto-pouso"></span>${sufixoAtual}`;
      }
      atualizarDominio();
    });
  });

  // Navegação inteligente no scroll
  const nav = document.getElementById('nav');
  let ultimoScroll = window.scrollY;
  window.addEventListener('scroll', () => {
    const atual = window.scrollY;
    if (nav) {
      if (atual > 120 && atual > ultimoScroll) {
        nav.classList.add('escondida');
      } else {
        nav.classList.remove('escondida');
      }
      if (atual > window.innerHeight * 0.45) {
        nav.classList.add('com-fundo');
      } else {
        nav.classList.remove('com-fundo');
      }
    }
    ultimoScroll = atual;
  }, { passive: true });

  // Entrada dos números grandes
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visivel');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });

  document.querySelectorAll('[data-animar]').forEach((el) => obs.observe(el));
}

// 3. Globo 3D Procedural (Zero dependência de arquivos externos que possam dar 404)
function iniciarGlobo() {
  const canvas = document.getElementById('globo-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 5.4;

  const grupoGlobo = new THREE.Group();
  scene.add(grupoGlobo);

  // Esfera grafite escura
  const geoEsfera = new THREE.SphereGeometry(1.55, 64, 64);
  const matEsfera = new THREE.MeshStandardMaterial({
    color: 0x1a1816,
    roughness: 0.85,
    metalness: 0.15,
  });
  const esfera = new THREE.Mesh(geoEsfera, matEsfera);
  grupoGlobo.add(esfera);

  // Malha sutil de paralelos/meridianos em relevo fino
  const geoWire = new THREE.SphereGeometry(1.556, 36, 24);
  const matWire = new THREE.MeshBasicMaterial({
    color: 0x2c2825,
    wireframe: true,
    transparent: true,
    opacity: 0.28,
  });
  grupoGlobo.add(new THREE.Mesh(geoWire, matWire));

  // Luzes quentes
  const luzAmbiental = new THREE.AmbientLight(0xffffff, 0.65);
  scene.add(luzAmbiental);

  const luzDirecional = new THREE.DirectionalLight(0xffdcb8, 1.8);
  luzDirecional.position.set(4, 3, 5);
  scene.add(luzDirecional);

  const luzBorda = new THREE.DirectionalLight(0xf2a65a, 0.9);
  luzBorda.position.set(-4, -2, -3);
  scene.add(luzBorda);

  // 12 Pontos acesos (Maputo, Luanda, Lisboa, São Paulo, Rio, Londres, Madrid, Lagos, Joanesburgo, Nova York, Tóquio, Dubai)
  const coordenadas = [
    [-25.96, 32.58],  // Maputo
    [-8.83, 13.23],   // Luanda
    [38.72, -9.13],   // Lisboa
    [-23.55, -46.63], // São Paulo
    [-22.90, -43.17], // Rio
    [51.50, -0.12],   // Londres
    [40.41, -3.70],   // Madrid
    [6.52, 3.37],     // Lagos
    [-26.20, 28.04],  // Joanesburgo
    [40.71, -74.00],  // Nova York
    [35.67, 139.65],  // Tóquio
    [25.20, 55.27],   // Dubai
  ];

  const geoPonto = new THREE.SphereGeometry(0.036, 16, 16);
  const geoHalo = new THREE.SphereGeometry(0.085, 16, 16);

  coordenadas.forEach(([lat, lon]) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const r = 1.565;

    const x = -r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.cos(phi);
    const z = r * Math.sin(phi) * Math.sin(theta);

    const matPonto = new THREE.MeshBasicMaterial({ color: 0xffd9ae });
    const ponto = new THREE.Mesh(geoPonto, matPonto);
    ponto.position.set(x, y, z);

    const matHalo = new THREE.MeshBasicMaterial({
      color: 0xf2a65a,
      transparent: true,
      opacity: 0.45,
    });
    const halo = new THREE.Mesh(geoHalo, matHalo);
    halo.position.set(x, y, z);

    grupoGlobo.add(ponto);
    grupoGlobo.add(halo);
  });

  // Posição inicial: focado em África/Europa/América do Sul
  grupoGlobo.rotation.y = -1.9;
  grupoGlobo.rotation.x = 0.22;

  // Interação de arraste no Hero
  let arrastando = false;
  let prevX = 0;
  let velY = 0.0022;

  window.addEventListener('pointerdown', (e) => {
    if (window.scrollY < window.innerHeight * 0.9) {
      arrastando = true;
      prevX = e.clientX;
    }
  });
  window.addEventListener('pointermove', (e) => {
    if (!arrastando) return;
    const dx = e.clientX - prevX;
    prevX = e.clientX;
    velY = dx * 0.005;
    grupoGlobo.rotation.y += velY;
  });
  window.addEventListener('pointerup', () => {
    arrastando = false;
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  canvas.classList.add('visivel');

  // Loop de animação com coreografia por scroll
  function animar() {
    requestAnimationFrame(animar);

    const scrollY = window.scrollY;
    const vh = window.innerHeight;
    const progresso = Math.min(scrollY / (vh * 2.4), 1.4);

    if (!arrastando) {
      velY *= 0.95;
      grupoGlobo.rotation.y += 0.002 + velY;
    }

    // No hero fica mais baixo cobrindo o pé de "Online", depois sobe e sai pelo alto antes do simulador
    const yBase = window.innerWidth < 860 ? -0.35 : -0.58;
    grupoGlobo.position.y = yBase + progresso * 3.6;

    const escala = window.innerWidth < 860 ? 1.15 : 1.0;
    grupoGlobo.scale.setScalar(escala);

    renderer.render(scene, camera);
  }

  animar();
}

iniciarRelogio();
iniciarInteracoes();
iniciarGlobo();
