import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createBotanicalLinerTexture,
  createContactShadowTexture,
  createCottonPaperTextures,
  createInvitationCardTexture,
  createWatercolorDeskTexture,
  createWaxSealBumpTexture,
} from './envelopeTextures';
import { WEDDING_CONFIG } from '../config/weddingConfig';

export type EnvelopeStage = 'sealed' | 'opening' | 'opened';

interface EnvelopeSceneProps {
  stage: EnvelopeStage;
  onStartOpening: () => void;
  onOpeningComplete: () => void;
  onSkip: () => void;
}

// Pre-allocated math helpers outside render loop (zero GC)
const _pointer = new THREE.Vector2(0, 0);
const _raycaster = new THREE.Raycaster();
const _petalDummy = new THREE.Object3D();

export default function EnvelopeScene({
  stage,
  onStartOpening,
  onOpeningComplete,
  onSkip,
}: EnvelopeSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<EnvelopeStage>(stage);
  const onStartOpeningRef = useRef(onStartOpening);
  const onOpeningCompleteRef = useRef(onOpeningComplete);
  const [webglFailed, setWebglFailed] = useState(false);
  const [sealHovered, setSealHovered] = useState(false);
  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  useEffect(() => {
    onStartOpeningRef.current = onStartOpening;
    onOpeningCompleteRef.current = onOpeningComplete;
  }, [onStartOpening, onOpeningComplete]);

  useEffect(() => {
    if (reducedMotion || webglFailed) return;
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL detection via GPU renderer string
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglFailed(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    // Scene, airy watercolor mist atmosphere & studio PMREM reflections
    const scene = new THREE.Scene();
    const bgColor = new THREE.Color('#EAF2ED');
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2(0xeaf2ed, 0.03);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const aspect = width / Math.max(height, 1);
    const camera = new THREE.PerspectiveCamera(36, aspect, 0.1, 60);
    const getResponsiveDistance = (asp: number) => (asp < 0.72 ? 8.2 : asp < 1.05 ? 6.8 : 5.75);
    const baseCamZ = getResponsiveDistance(aspect);
    camera.position.set(0, 0.35, baseCamZ);
    camera.lookAt(0, 0, 0);

    // Three-point watercolor daylight studio lighting (<= 1 shadow caster)
    const hemiLight = new THREE.HemisphereLight(0xfafdfb, 0xa2bcac, 0.86);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfdfefd, 1.82);
    keyLight.position.set(3.2, 5.2, 4.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    const d = 3.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd7ede3, 0.92);
    rimLight.position.set(-3.8, 2.4, -2.5);
    scene.add(rimLight);

    // Procedural + Watercolor Artwork Textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const paperTex = createCottonPaperTextures(maxAniso);
    const linerTex = createBotanicalLinerTexture(maxAniso);
    const cardTex = createInvitationCardTexture(maxAniso);
    const deskTex = createWatercolorDeskTexture(maxAniso);
    const sealBumpTex = createWaxSealBumpTexture(maxAniso);
    const shadowTex = createContactShadowTexture();

    // Materials (varying roughness & metalness across adjacent parts)
    const paperMat = new THREE.MeshStandardMaterial({
      map: paperTex.map,
      bumpMap: paperTex.bumpMap,
      bumpScale: 0.007,
      roughness: 0.9,
      metalness: 0.01,
      color: 0xffffff,
    });

    const paperFoldMat = new THREE.MeshStandardMaterial({
      map: paperTex.map,
      bumpMap: paperTex.bumpMap,
      bumpScale: 0.008,
      roughness: 0.94,
      metalness: 0.01,
      color: 0xf1f8f4,
    });

    const linerMat = new THREE.MeshStandardMaterial({
      map: linerTex,
      roughness: 0.86,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });

    const cardPaperMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      bumpMap: paperTex.bumpMap,
      bumpScale: 0.004,
      roughness: 0.82,
      metalness: 0.01,
    });

    const cardFaceMat = new THREE.MeshStandardMaterial({
      map: cardTex,
      roughness: 0.72,
      metalness: 0.02,
    });

    const brushedSageMetalMat = new THREE.MeshPhysicalMaterial({
      color: 0x91aca0,
      metalness: 0.88,
      roughness: 0.25,
      anisotropy: 0.8,
      clearcoat: 0.22,
    });

    const waxMat = new THREE.MeshPhysicalMaterial({
      color: 0x1f4e3d,
      bumpMap: sealBumpTex,
      bumpScale: 0.024,
      roughness: 0.3,
      metalness: 0.05,
      clearcoat: 0.52,
      clearcoatRoughness: 0.22,
    });

    // Grounded watercolor paper backdrop plane + soft radial contact shadow
    const deskGeo = new THREE.PlaneGeometry(36, 36);
    const deskMat = new THREE.MeshStandardMaterial({
      map: deskTex,
      roughness: 0.96,
      metalness: 0.0,
    });
    const deskMesh = new THREE.Mesh(deskGeo, deskMat);
    deskMesh.rotation.x = -Math.PI / 2;
    deskMesh.position.y = -1.62;
    deskMesh.receiveShadow = true;
    scene.add(deskMesh);

    const contactShadowGeo = new THREE.PlaneGeometry(4.4, 3.0);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, -1.6, 0.05);
    scene.add(contactShadow);

    // Subtle floating watercolor eucalyptus leaves around the scene (1 instanced draw call)
    const leafCount = 18;
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, -0.055);
    leafShape.quadraticCurveTo(0.036, 0, 0, 0.065);
    leafShape.quadraticCurveTo(-0.036, 0, 0, -0.055);
    const leafGeo = new THREE.ShapeGeometry(leafShape);
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x6a9b84,
      roughness: 0.85,
      metalness: 0.0,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
    });
    const floatingLeaves = new THREE.InstancedMesh(leafGeo, leafMat, leafCount);
    const leafData = Array.from({ length: leafCount }, (_, idx) => {
      const angle = (idx / leafCount) * Math.PI * 2;
      const radius = 2.0 + (idx % 3) * 0.55;
      return {
        baseX: Math.cos(angle) * radius,
        baseY: -0.9 + ((idx * 0.37) % 2.1),
        baseZ: -0.9 + Math.sin(angle) * 0.75,
        speed: 0.35 + (idx % 4) * 0.1,
        phase: idx * 0.85,
        scale: 0.85 + (idx % 3) * 0.16,
      };
    });
    const leafColors = [new THREE.Color('#6A9B84'), new THREE.Color('#8AB7A3'), new THREE.Color('#4F7B6A')];
    leafData.forEach((ld, i) => {
      _petalDummy.position.set(ld.baseX, ld.baseY, ld.baseZ);
      _petalDummy.scale.setScalar(ld.scale);
      _petalDummy.updateMatrix();
      floatingLeaves.setMatrixAt(i, _petalDummy.matrix);
      floatingLeaves.setColorAt(i, leafColors[i % leafColors.length]);
    });
    floatingLeaves.instanceMatrix.needsUpdate = true;
    if (floatingLeaves.instanceColor) floatingLeaves.instanceColor.needsUpdate = true;
    floatingLeaves.computeBoundingSphere();
    scene.add(floatingLeaves);

    // =========================================================================
    // COMPOSITE 8-PART 3D WATERCOLOR ENVELOPE GROUP
    // =========================================================================
    const envelopeRoot = new THREE.Group();
    envelopeRoot.position.set(0, -0.08, 0);
    scene.add(envelopeRoot);

    const W = 3.2;
    const H = 2.15;

    // 1. Back Panel (extruded beveled watercolor cotton paper)
    const backShape = new THREE.Shape();
    backShape.moveTo(-W / 2, -H / 2);
    backShape.lineTo(W / 2, -H / 2);
    backShape.lineTo(W / 2, H / 2);
    backShape.lineTo(-W / 2, H / 2);
    backShape.closePath();

    const backGeo = new THREE.ExtrudeGeometry(backShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    const backMesh = new THREE.Mesh(backGeo, paperMat);
    backMesh.position.z = -0.015;
    backMesh.castShadow = true;
    backMesh.receiveShadow = true;
    envelopeRoot.add(backMesh);

    // 2. Inner Botanical Watercolor Liner inside back pocket
    const linerGeo = new THREE.PlaneGeometry(W - 0.14, H - 0.12);
    const linerMesh = new THREE.Mesh(linerGeo, linerMat);
    linerMesh.position.set(0, 0.02, 0.016);
    envelopeRoot.add(linerMesh);

    // 3. Left & Right Side Flaps
    const sideFlapShape = new THREE.Shape();
    sideFlapShape.moveTo(-W / 2, -H / 2);
    sideFlapShape.lineTo(-W / 2, H / 2);
    sideFlapShape.lineTo(-0.08, 0.04);
    sideFlapShape.closePath();

    const sideFlapGeo = new THREE.ExtrudeGeometry(sideFlapShape, {
      depth: 0.01,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 1,
    });

    const leftFlap = new THREE.Mesh(sideFlapGeo, paperFoldMat);
    leftFlap.position.z = 0.032;
    leftFlap.castShadow = true;
    leftFlap.receiveShadow = true;
    envelopeRoot.add(leftFlap);

    const rightFlap = new THREE.Mesh(sideFlapGeo, paperFoldMat);
    rightFlap.scale.x = -1;
    rightFlap.position.z = 0.032;
    rightFlap.castShadow = true;
    rightFlap.receiveShadow = true;
    envelopeRoot.add(rightFlap);

    // 4. Front Bottom Pocket Fold
    const pocketShape = new THREE.Shape();
    pocketShape.moveTo(-W / 2, -H / 2);
    pocketShape.lineTo(W / 2, -H / 2);
    pocketShape.lineTo(W / 2, -0.35);
    pocketShape.lineTo(0.18, 0.24);
    pocketShape.quadraticCurveTo(0, 0.34, -0.18, 0.24);
    pocketShape.lineTo(-W / 2, -0.35);
    pocketShape.closePath();

    const pocketGeo = new THREE.ExtrudeGeometry(pocketShape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 2,
    });
    const pocketMesh = new THREE.Mesh(pocketGeo, paperMat);
    pocketMesh.position.z = 0.048;
    pocketMesh.castShadow = true;
    pocketMesh.receiveShadow = true;
    envelopeRoot.add(pocketMesh);

    // 5. Watercolor Invitation Card (inside pocket, rises out on open)
    const cardGroup = new THREE.Group();
    cardGroup.position.set(0, -0.04, 0.032);
    envelopeRoot.add(cardGroup);

    const cardW = W - 0.26;
    const cardH = H - 0.22;
    const cardBodyShape = new THREE.Shape();
    cardBodyShape.moveTo(-cardW / 2, -cardH / 2);
    cardBodyShape.lineTo(cardW / 2, -cardH / 2);
    cardBodyShape.lineTo(cardW / 2, cardH / 2);
    cardBodyShape.lineTo(-cardW / 2, cardH / 2);
    cardBodyShape.closePath();

    const cardBodyGeo = new THREE.ExtrudeGeometry(cardBodyShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    const cardBodyMesh = new THREE.Mesh(cardBodyGeo, cardPaperMat);
    cardBodyMesh.castShadow = true;
    cardGroup.add(cardBodyMesh);

    const cardFaceGeo = new THREE.PlaneGeometry(cardW - 0.04, cardH - 0.04);
    const cardFaceMesh = new THREE.Mesh(cardFaceGeo, cardFaceMat);
    cardFaceMesh.position.z = 0.022;
    cardGroup.add(cardFaceMesh);

    const edgeTop = new THREE.Mesh(
      new THREE.BoxGeometry(cardW + 0.012, 0.014, 0.022),
      brushedSageMetalMat,
    );
    edgeTop.position.set(0, cardH / 2, 0.008);
    cardGroup.add(edgeTop);

    // 6. Articulated Top Triangular Flap (pivots at top edge y = H / 2)
    const topFlapPivot = new THREE.Group();
    topFlapPivot.position.set(0, H / 2, 0.068);
    envelopeRoot.add(topFlapPivot);

    const flapShape = new THREE.Shape();
    flapShape.moveTo(-W / 2, 0);
    flapShape.lineTo(W / 2, 0);
    flapShape.lineTo(0.18, -1.26);
    flapShape.quadraticCurveTo(0, -1.36, -0.18, -1.26);
    flapShape.closePath();

    const flapGeo = new THREE.ExtrudeGeometry(flapShape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    const flapOuterMesh = new THREE.Mesh(flapGeo, paperMat);
    flapOuterMesh.castShadow = true;
    flapOuterMesh.receiveShadow = true;
    topFlapPivot.add(flapOuterMesh);

    // Inner botanical watercolor liner on underside of top flap
    const flapInnerShape = new THREE.Shape();
    flapInnerShape.moveTo(-W / 2 + 0.08, -0.04);
    flapInnerShape.lineTo(W / 2 - 0.08, -0.04);
    flapInnerShape.lineTo(0.14, -1.18);
    flapInnerShape.quadraticCurveTo(0, -1.26, -0.14, -1.18);
    flapInnerShape.closePath();

    const flapInnerGeo = new THREE.ShapeGeometry(flapInnerShape);
    const uvAttr = flapInnerGeo.attributes.uv;
    for (let i = 0; i < uvAttr.count; i++) {
      uvAttr.setXY(
        i,
        (uvAttr.getX(i) + W / 2) / W,
        (uvAttr.getY(i) + 1.3) / 1.3,
      );
    }
    const flapInnerMesh = new THREE.Mesh(flapInnerGeo, linerMat);
    flapInnerMesh.position.z = -0.005;
    topFlapPivot.add(flapInnerMesh);

    // 7. Sculpted Botanical Wax Seal (LatheGeometry medallion + brushed sage-silver rim)
    const sealGroup = new THREE.Group();
    sealGroup.position.set(0, -1.14, 0.03);
    topFlapPivot.add(sealGroup);

    const sealProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.28, 0.0),
      new THREE.Vector2(0.32, 0.025),
      new THREE.Vector2(0.30, 0.052),
      new THREE.Vector2(0.24, 0.056),
      new THREE.Vector2(0.21, 0.038),
      new THREE.Vector2(0.0, 0.038),
    ];
    const sealGeo = new THREE.LatheGeometry(sealProfile, 40);
    sealGeo.rotateX(Math.PI / 2);
    const sealMesh = new THREE.Mesh(sealGeo, waxMat);
    sealMesh.castShadow = true;
    sealGroup.add(sealMesh);

    const sealDiscGeo = new THREE.CylinderGeometry(0.205, 0.205, 0.016, 36);
    sealDiscGeo.rotateX(Math.PI / 2);
    const sealDiscMesh = new THREE.Mesh(sealDiscGeo, waxMat);
    sealDiscMesh.position.z = 0.038;
    sealGroup.add(sealDiscMesh);

    const sealRimGeo = new THREE.TorusGeometry(0.225, 0.011, 12, 48);
    const sealRim = new THREE.Mesh(sealRimGeo, brushedSageMetalMat);
    sealRim.position.z = 0.048;
    sealGroup.add(sealRim);

    // 8. Invisible simplified click/raycast proxy covering the envelope & seal
    const hitboxGeo = new THREE.BoxGeometry(W + 0.2, H + 0.2, 0.35);
    const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitboxMesh = new THREE.Mesh(hitboxGeo, hitboxMat);
    hitboxMesh.position.set(0, 0, 0.05);
    envelopeRoot.add(hitboxMesh);

    let openProgress = 0;
    let completeTriggered = false;
    let pointerHover = false;
    let lastRaycastTime = 0;
    let frameId = 0;
    let disposed = false;

    const clock = new THREE.Clock();

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      _pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
      if (stageRef.current !== 'sealed') {
        if (pointerHover) {
          pointerHover = false;
          canvas.style.cursor = 'default';
          setSealHovered(false);
        }
        return;
      }
      const now = performance.now();
      if (now - lastRaycastTime < 60) return;
      lastRaycastTime = now;

      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObject(hitboxMesh, false);
      const isOver = hits.length > 0;
      if (isOver !== pointerHover) {
        pointerHover = isOver;
        canvas.style.cursor = isOver ? 'pointer' : 'default';
        setSealHovered(isOver);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (stageRef.current !== 'sealed') return;
      updatePointer(e.clientX, e.clientY);
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObject(hitboxMesh, false);
      if (hits.length > 0) {
        onStartOpeningRef.current();
      }
    };

    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerdown', handlePointerDown);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const newAsp = w / Math.max(h, 1);
      camera.aspect = newAsp;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const currentStage = stageRef.current;

      // Gently drift watercolor eucalyptus leaves in the background
      for (let i = 0; i < leafCount; i++) {
        const ld = leafData[i];
        _petalDummy.position.set(
          ld.baseX + Math.sin(elapsed * ld.speed + ld.phase) * 0.12,
          ld.baseY + Math.cos(elapsed * ld.speed * 0.8 + ld.phase) * 0.08,
          ld.baseZ,
        );
        _petalDummy.rotation.set(
          elapsed * 0.25 + ld.phase,
          elapsed * 0.32 + ld.phase,
          Math.sin(elapsed * 0.4 + ld.phase) * 0.6,
        );
        _petalDummy.scale.setScalar(ld.scale);
        _petalDummy.updateMatrix();
        floatingLeaves.setMatrixAt(i, _petalDummy.matrix);
      }
      floatingLeaves.instanceMatrix.needsUpdate = true;

      if (currentStage === 'sealed') {
        const targetRotY = _pointer.x * 0.14;
        const targetRotX = -_pointer.y * 0.09 + 0.06;
        envelopeRoot.rotation.y = THREE.MathUtils.damp(envelopeRoot.rotation.y, targetRotY, 5.5, delta);
        envelopeRoot.rotation.x = THREE.MathUtils.damp(envelopeRoot.rotation.x, targetRotX, 5.5, delta);
        envelopeRoot.position.y = -0.06 + Math.sin(elapsed * 1.45) * 0.035;

        const sealTargetZ = pointerHover ? 0.065 : 0.03;
        const sealTargetScale = pointerHover ? 1.07 : 1.0;
        sealGroup.position.z = THREE.MathUtils.damp(sealGroup.position.z, sealTargetZ, 8, delta);
        const s = THREE.MathUtils.damp(sealGroup.scale.x, sealTargetScale, 8, delta);
        sealGroup.scale.setScalar(s);

        contactShadow.material.opacity = 0.5 - Math.sin(elapsed * 1.45) * 0.04;
      } else if (currentStage === 'opening') {
        openProgress = Math.min(1, openProgress + delta * 0.44);

        const sealT = THREE.MathUtils.smoothstep(openProgress, 0.0, 0.28);
        sealGroup.position.z = 0.03 + sealT * 0.65;
        sealGroup.position.y = -1.14 + sealT * 0.35;
        sealGroup.rotation.x = -sealT * 0.8;
        const sealScale = Math.max(0.001, 1 - sealT);
        sealGroup.scale.setScalar(sealScale);
        sealGroup.visible = sealT < 0.98;

        const flapT = THREE.MathUtils.smoothstep(openProgress, 0.14, 0.56);
        topFlapPivot.rotation.x = -flapT * Math.PI * 0.92;

        const cardSlideT = THREE.MathUtils.smoothstep(openProgress, 0.38, 0.72);
        const cardForwardT = THREE.MathUtils.smoothstep(openProgress, 0.65, 0.96);
        cardGroup.position.y = -0.04 + cardSlideT * 2.15 - cardForwardT * 1.78;
        cardGroup.position.z = 0.032 + cardForwardT * 1.42;
        cardGroup.rotation.x = -cardForwardT * 0.04;
        cardGroup.scale.setScalar(1 + cardForwardT * 0.16);

        envelopeRoot.rotation.y = THREE.MathUtils.damp(envelopeRoot.rotation.y, 0, 5, delta);
        envelopeRoot.rotation.x = THREE.MathUtils.damp(
          envelopeRoot.rotation.x,
          0.12 - cardForwardT * 0.14,
          5,
          delta,
        );
        envelopeRoot.position.y = -0.06 - cardForwardT * 0.42;

        const targetCamZ = getResponsiveDistance(camera.aspect) - cardForwardT * 0.95;
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.35 - cardForwardT * 0.25, 4.5, delta);

        if (openProgress >= 0.99 && !completeTriggered) {
          completeTriggered = true;
          onOpeningCompleteRef.current();
        }
      }

      renderer.render(scene, camera);

      if (currentStage !== 'opened') {
        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('webglcontextlost', handleContextLost);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      paperTex.map.dispose();
      paperTex.bumpMap.dispose();
      linerTex.dispose();
      cardTex.dispose();
      deskTex.dispose();
      sealBumpTex.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [reducedMotion, webglFailed]);

  // Fallback for reduced motion or unavailable WebGL
  if (reducedMotion || webglFailed) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center wc-wash-band px-6 py-10 text-center">
        <div className="max-w-lg w-full wc-stationery-card border border-[#C9DBD0] p-8 sm:p-12 shadow-sm">
          <p className="text-xs tracking-[0.22em] uppercase text-[#1F4E3D] font-semibold mb-3">
            Invitación de Boda · Acuarela Botánica
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#142119] mb-3 [text-wrap:balance]">
            {WEDDING_CONFIG.coupleNames}
          </h1>
          <p className="text-sm text-[#465B4E] mb-8">
            {WEDDING_CONFIG.weekdayDisplay} · {WEDDING_CONFIG.venue.name}
          </p>
          <div className="overflow-hidden border border-[#C9DBD0] bg-white p-2 mb-8 aspect-[16/9]">
            <img
              src={WEDDING_CONFIG.images.heroCourtyard}
              alt="Acuarela botánica del patio de olivos de la finca"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#1F4E3D] text-white text-sm font-medium tracking-wide hover:bg-[#163A2D] transition-colors cursor-pointer whitespace-nowrap"
          >
            Abrir invitación
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#EAF2ED] transition-opacity duration-700 ${
        stage === 'opened' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-label="Sobre de invitación en acuarela botánica 3D"
    >
      {/* Isolated WebGL canvas mount */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Minimal Top Brand Header (no clutter, unobstructed viewport center) */}
      <div className="pointer-events-none fixed top-0 inset-x-0 flex flex-col items-center pt-7 sm:pt-9 px-4 text-center">
        <p className="text-xs tracking-[0.22em] uppercase text-[#465B4E]">
          {WEDDING_CONFIG.dateDisplay} · {WEDDING_CONFIG.city}
        </p>
        <p className="font-serif text-2xl sm:text-3xl text-[#142119] mt-1">
          {WEDDING_CONFIG.coupleNames}
        </p>
      </div>

      {/* Bottom Accessible Action Bar (no backdrop-blur over WebGL) */}
      {stage === 'sealed' && (
        <div className="fixed bottom-8 inset-x-0 flex flex-col items-center gap-3 px-4">
          <p className="text-xs sm:text-sm text-[#465B4E] text-center">
            {sealHovered
              ? 'Pulsa para abrir el sello botánico de lacre'
              : 'Toca el sello de lacre o pulsa el botón para abrir el sobre'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onStartOpening}
              className="px-7 py-3 bg-[#1F4E3D] text-white text-sm font-medium tracking-wide shadow-md hover:bg-[#163A2D] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
            >
              Abrir invitación
            </button>
            <button
              type="button"
              onClick={onSkip}
              className="px-5 py-3 bg-white border border-[#C9DBD0] text-[#142119] text-sm font-medium hover:bg-[#EAF3EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
            >
              Ir directo a la web
            </button>
          </div>
        </div>
      )}

      {stage === 'opening' && (
        <div className="fixed bottom-8 inset-x-0 flex justify-center px-4">
          <button
            type="button"
            onClick={onSkip}
            className="px-5 py-2.5 bg-white border border-[#C9DBD0] text-[#465B4E] text-xs font-medium hover:text-[#142119] transition-colors whitespace-nowrap cursor-pointer"
          >
            Saltar animación
          </button>
        </div>
      )}
    </div>
  );
}
