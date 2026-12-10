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
  const valorDestaque = document.getElementById('valor-destaque');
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
      if (valorDestaque) valorDestaque.textContent = valorTexto;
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

// 3. Gera textura realista do mapa-múndi (continentes, relevo e brilho oceânico) em Canvas 2D
function criarTexturasTerra() {
  const W = 2048;
  const H = 1024;

  const canvasCor = document.createElement('canvas');
  canvasCor.width = W;
  canvasCor.height = H;
  const ctx = canvasCor.getContext('2d');

  const canvasBump = document.createElement('canvas');
  canvasBump.width = W;
  canvasBump.height = H;
  const btx = canvasBump.getContext('2d');

  // Oceano profundo grafite-escuro com sutil variação de profundidade
  const gradMar = ctx.createLinearGradient(0, 0, 0, H);
  gradMar.addColorStop(0, '#0b0a09');
  gradMar.addColorStop(0.5, '#11100e');
  gradMar.addColorStop(1, '#0b0a09');
  ctx.fillStyle = gradMar;
  ctx.fillRect(0, 0, W, H);

  btx.fillStyle = '#080808';
  btx.fillRect(0, 0, W, H);

  // Polígonos detalhados dos continentes (lon, lat)
  const continentes = [
    // América do Norte
    [[-168,66],[-162,60],[-150,61],[-140,60],[-130,55],[-125,49],[-124,40],[-117,32],[-110,24],[-105,20],[-96,18],[-90,15],[-84,10],[-79,9],[-83,15],[-88,21],[-97,26],[-95,29],[-89,30],[-82,25],[-80,31],[-75,36],[-70,42],[-65,45],[-60,47],[-67,50],[-56,52],[-64,60],[-78,62],[-82,54],[-93,57],[-95,64],[-110,69],[-135,70],[-156,71]],
    // Groenlândia
    [[-52,60],[-43,60],[-35,66],[-22,71],[-18,77],[-25,82],[-45,83],[-62,81],[-72,77],[-58,72],[-53,66]],
    // América do Sul
    [[-80,10],[-75,11],[-68,12],[-61,10],[-52,4],[-48,-1],[-41,-3],[-35,-6],[-35,-9],[-39,-15],[-41,-22],[-48,-26],[-53,-33],[-58,-38],[-63,-41],[-66,-47],[-68,-54],[-73,-54],[-75,-46],[-72,-36],[-70,-24],[-71,-18],[-76,-14],[-81,-5],[-78,2]],
    // Europa
    [[-9,37],[-9,43],[-2,43],[-5,48],[2,51],[8,54],[9,58],[11,59],[5,61],[11,65],[20,70],[28,71],[32,69],[40,67],[50,68],[60,68],[60,55],[52,51],[45,47],[39,45],[33,46],[29,41],[26,40],[23,37],[16,38],[14,41],[12,44],[9,44],[4,43],[0,40],[-5,36]],
    // Reino Unido & Irlanda
    [[-6,50],[1,51],[1,53],[-2,56],[-5,58],[-6,55]],
    [[-10,52],[-6,52],[-6,55],[-10,54]],
    // África
    [[-17,15],[-17,21],[-13,27],[-6,35],[3,37],[10,37],[11,33],[20,32],[25,31],[32,31],[34,28],[40,19],[43,12],[51,12],[49,5],[41,-2],[40,-11],[36,-18],[35,-24],[31,-30],[26,-34],[18,-34],[17,-29],[14,-22],[12,-16],[12,-6],[9,1],[9,4],[3,6],[-5,5],[-8,4],[-13,9]],
    // Madagascar
    [[44,-25],[47,-25],[50,-16],[49,-12],[46,-16],[44,-21]],
    // Ásia
    [[27,41],[35,42],[41,41],[50,40],[53,37],[60,37],[60,55],[60,68],[72,72],[85,73],[105,77],[120,73],[140,72],[160,69],[178,66],[170,60],[162,56],[156,51],[142,54],[136,45],[130,42],[129,35],[126,38],[122,40],[118,39],[122,35],[121,30],[117,23],[110,20],[108,16],[109,12],[104,10],[101,13],[103,2],[100,6],[98,16],[92,22],[88,22],[85,19],[80,13],[77,8],[73,19],[68,24],[62,25],[56,27],[50,30],[48,29],[55,24],[59,22],[54,17],[45,13],[42,17],[38,22],[35,28],[36,33],[36,36],[28,36]],
    // Japão & Sudeste Asiático Insular
    [[130,31],[135,34],[140,36],[141,41],[145,44],[140,43],[136,37],[131,34]],
    [[96,5],[104,-3],[106,-6],[114,-8],[118,-8],[117,-2],[110,1],[109,-3],[102,0]],
    [[119,-5],[122,-5],[125,1],[121,1]],
    [[120,14],[122,18],[125,12],[125,6],[122,7]],
    // Austrália & Nova Zelândia
    [[114,-22],[122,-18],[127,-14],[131,-12],[136,-12],[136,-15],[141,-16],[142,-11],[146,-19],[150,-23],[153,-28],[150,-37],[144,-38],[138,-35],[131,-32],[123,-34],[115,-34],[113,-26]],
    [[167,-46],[171,-44],[174,-41],[178,-38],[174,-35],[172,-41],[168,-44]]
  ];

  const lonToX = (lon) => ((lon + 180) / 360) * W;
  const latToY = (lat) => ((90 - lat) / 180) * H;

  // Grade sutil de coordenadas no oceano
  ctx.strokeStyle = 'rgba(242, 237, 230, 0.045)';
  ctx.lineWidth = 1;
  for (let lon = -150; lon <= 180; lon += 30) {
    ctx.beginPath();
    ctx.moveTo(lonToX(lon), 0);
    ctx.lineTo(lonToX(lon), H);
    ctx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    ctx.beginPath();
    ctx.moveTo(0, latToY(lat));
    ctx.lineTo(W, latToY(lat));
    ctx.stroke();
  }

  // Desenha massas continentais com relevo e borda iluminada
  continentes.forEach((poly) => {
    ctx.beginPath();
    btx.beginPath();
    poly.forEach(([lon, lat], i) => {
      const x = lonToX(lon);
      const y = latToY(lat);
      if (i === 0) {
        ctx.moveTo(x, y);
        btx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
        btx.lineTo(x, y);
      }
    });
    ctx.closePath();
    btx.closePath();

    ctx.fillStyle = '#262320';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 166, 90, 0.24)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    btx.fillStyle = '#c8c8c8';
    btx.fill();
  });

  // Pontos de cidades luminosas na textura para dar profundidade de noite orbital
  for (let i = 0; i < 420; i++) {
    const c = continentes[i % continentes.length];
    const p1 = c[i % c.length];
    const p2 = c[(i + 1) % c.length];
    const t = ((i * 37) % 100) / 100;
    const lon = p1[0] + (p2[0] - p1[0]) * t + Math.sin(i) * 1.4;
    const lat = p1[1] + (p2[1] - p1[1]) * t + Math.cos(i) * 1.4;
    const x = lonToX(lon);
    const y = latToY(lat);
    ctx.fillStyle = 'rgba(242, 166, 90, 0.35)';
    ctx.fillRect(x, y, 2, 2);
  }

  const mapTex = new THREE.CanvasTexture(canvasCor);
  mapTex.colorSpace = THREE.SRGBColorSpace;
  mapTex.anisotropy = 8;

  const bumpTex = new THREE.CanvasTexture(canvasBump);
  bumpTex.anisotropy = 4;

  return { mapTex, bumpTex };
}

// 4. Globo 3D Realista com Continentes, Relevo, Atmosfera e Pontos Pulsantes
function iniciarGlobo() {
  const canvas = document.getElementById('globo-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 5.4;

  const grupoGlobo = new THREE.Group();
  scene.add(grupoGlobo);

  const { mapTex, bumpTex } = criarTexturasTerra();

  // Esfera da Terra com textura de continentes + relevo
  const geoEsfera = new THREE.SphereGeometry(1.56, 96, 96);
  const matEsfera = new THREE.MeshStandardMaterial({
    map: mapTex,
    bumpMap: bumpTex,
    bumpScale: 0.025,
    roughness: 0.72,
    metalness: 0.18,
  });
  const esfera = new THREE.Mesh(geoEsfera, matEsfera);
  grupoGlobo.add(esfera);

  // Halo atmosférico realista (Fresnel Shader)
  const geoAtm = new THREE.SphereGeometry(1.635, 64, 64);
  const matAtm = new THREE.ShaderMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      corAtm: { value: new THREE.Color(0xf2a65a) },
    },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 corAtm;
      varying vec3 vNormal;
      void main() {
        float intensidade = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
        gl_FragColor = vec4(corAtm, max(0.0, intensidade) * 0.55);
      }
    `,
  });
  grupoGlobo.add(new THREE.Mesh(geoAtm, matAtm));

  // Iluminação cinematográfica
  const luzAmbiental = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(luzAmbiental);

  const luzSol = new THREE.DirectionalLight(0xffe6cc, 2.2);
  luzSol.position.set(4.5, 2.8, 4.2);
  scene.add(luzSol);

  const luzContra = new THREE.DirectionalLight(0xf2a65a, 1.15);
  luzContra.position.set(-4.5, -2.0, -2.5);
  scene.add(luzContra);

  // 12 Pontos estratégicos (Maputo, Luanda, Lisboa, São Paulo, Rio, Londres, Madrid, Lagos, Joanesburgo, Nova York, Tóquio, Dubai)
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

  // Textura radial suave para o brilho dos pinos (sem bolinhas duras)
  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = 64;
  spriteCanvas.height = 64;
  const sctx = spriteCanvas.getContext('2d');
  const sgrad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  sgrad.addColorStop(0, 'rgba(255, 240, 218, 1)');
  sgrad.addColorStop(0.28, 'rgba(242, 166, 90, 0.9)');
  sgrad.addColorStop(0.65, 'rgba(242, 166, 90, 0.22)');
  sgrad.addColorStop(1, 'rgba(242, 166, 90, 0)');
  sctx.fillStyle = sgrad;
  sctx.fillRect(0, 0, 64, 64);
  const spriteTex = new THREE.CanvasTexture(spriteCanvas);

  const sprites = [];
  coordenadas.forEach(([lat, lon], idx) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const r = 1.575;

    const x = -r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.cos(phi);
    const z = r * Math.sin(phi) * Math.sin(theta);

    const matSprite = new THREE.SpriteMaterial({
      map: spriteTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(matSprite);
    sprite.position.set(x, y, z);
    sprite.scale.set(0.16, 0.16, 1);
    grupoGlobo.add(sprite);
    sprites.push({ sprite, fase: idx * 0.55 });
  });

  // Posição inicial: África, Europa e Atlântico bem visíveis
  grupoGlobo.rotation.y = -1.85;
  grupoGlobo.rotation.x = 0.24;

  // Interação de arraste no Hero
  let arrastando = false;
  let prevX = 0;
  let prevY = 0;
  let velY = 0.002;

  window.addEventListener('pointerdown', (e) => {
    if (window.scrollY < window.innerHeight * 0.9) {
      arrastando = true;
      prevX = e.clientX;
      prevY = e.clientY;
    }
  });
  window.addEventListener('pointermove', (e) => {
    if (!arrastando) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;
    velY = dx * 0.005;
    grupoGlobo.rotation.y += velY;
    grupoGlobo.rotation.x = Math.max(-0.55, Math.min(0.65, grupoGlobo.rotation.x + dy * 0.0035));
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

  const clock = new THREE.Clock();

  function animar() {
    requestAnimationFrame(animar);
    const t = clock.getElapsedTime();

    const scrollY = window.scrollY;
    const vh = window.innerHeight;
    const progresso = Math.min(scrollY / (vh * 2.4), 1.4);

    if (!arrastando) {
      velY *= 0.95;
      grupoGlobo.rotation.y += 0.0018 + velY;
      grupoGlobo.rotation.x += (0.24 - grupoGlobo.rotation.x) * 0.02;
    }

    // Pulso orgânico nos pontos das cidades
    sprites.forEach(({ sprite, fase }) => {
      const s = 0.14 + Math.sin(t * 2.2 + fase) * 0.035;
      sprite.scale.set(s, s, 1);
    });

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
