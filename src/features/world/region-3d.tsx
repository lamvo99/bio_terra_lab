"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import type { BufferGeometry, Color, InstancedMesh, Material, PlaneGeometry, Points, Texture } from "three";
import type { WorldBiomeId, WorldSceneType, WorldVisualEnvironment } from "@/types/world";

type ThreeModule = typeof import("three");
type OrbitControlsCtor = typeof import("three/examples/jsm/controls/OrbitControls.js").OrbitControls;

interface Region3DProps {
  slug: string;
  name: string;
  biome: WorldBiomeId;
  scene: WorldSceneType;
  variant?: string;
  palette: WorldVisualEnvironment["palette"];
  latitude: number;
  longitude: number;
}

interface SceneApi {
  setAutoRotate: (value: boolean) => void;
  resetView: () => void;
}

interface SceneTextureSet {
  map: Texture;
  normalMap: Texture;
  rockNormalMap: Texture;
}

function textureKeyForScene(sceneType: WorldSceneType): string {
  if (sceneType === "desert") return "sand";
  if (sceneType === "alpine") return "rock";
  if (sceneType === "arctic" || sceneType === "antarctic") return "snow";
  if (sceneType === "reef") return "coral";
  return "forest";
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const value = Number.parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function mixHex(first: string, second: string, amount: number): string {
  const a = hexToRgb(first);
  const b = hexToRgb(second);
  return `#${a
    .map((value, index) => Math.round(value + (b[index]! - value) * amount).toString(16).padStart(2, "0"))
    .join("")}`;
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(x: number, y: number, seed: number): number {
  const value = Math.sin(x * 127.1 + y * 311.7 + seed * 0.017) * 43758.5453123;
  return value - Math.floor(value);
}

function noise2(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  const top = a + (b - a) * ux;
  const bottom = c + (d - c) * ux;
  return top + (bottom - top) * uy;
}

function fbm(x: number, y: number, seed: number, octaves = 4): number {
  let amplitude = 0.5;
  let frequency = 1;
  let sum = 0;
  let total = 0;
  for (let octave = 0; octave < octaves; octave += 1) {
    sum += noise2(x * frequency, y * frequency, seed + octave * 17.13) * amplitude;
    total += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }
  return sum / total;
}

function buildRegionScene(
  THREE: ThreeModule,
  OrbitControls: OrbitControlsCtor,
  container: HTMLDivElement,
  props: Region3DProps,
  apiRef: MutableRefObject<SceneApi | null>,
  setStatus: (status: "loading" | "ready" | "failed") => void,
  setAutoRotate: (value: boolean) => void,
  textures: SceneTextureSet,
) {
  const { scene: sceneType, palette, slug } = props;
  const seed = hashString(slug) % 100000;
  const isMobile = container.clientWidth < 640;
  const quality = isMobile ? 0.62 : 1;
  const disposables: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = sceneType === "reef" ? 0.9 : 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.setAttribute("aria-hidden", "true");
  container.appendChild(renderer.domElement);

  for (const texture of [textures.map, textures.normalMap, textures.rockNormalMap]) {
    keep(texture);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }
  const terrainTextureRepeat =
    sceneType === "reef"
      ? 8
      : sceneType === "desert"
        ? 16
        : sceneType === "alpine"
          ? 15
          : sceneType === "arctic" || sceneType === "antarctic"
            ? 12
            : 16;
  textures.map.colorSpace = THREE.SRGBColorSpace;
  textures.map.repeat.set(terrainTextureRepeat, terrainTextureRepeat);
  textures.normalMap.colorSpace = THREE.NoColorSpace;
  textures.normalMap.repeat.set(terrainTextureRepeat, terrainTextureRepeat);
  textures.rockNormalMap.colorSpace = THREE.NoColorSpace;
  textures.rockNormalMap.repeat.set(2, 2);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 900);
  camera.position.set(38, 28, 46);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.minDistance = 26;
  controls.maxDistance = 88;
  controls.maxPolarAngle = 1.46;
  controls.minPolarAngle = 0.22;
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.75;
  controls.autoRotateSpeed = 0.55;
  controls.target.set(0, 5, 0);
  let needsRender = true;
  controls.addEventListener("change", () => {
    needsRender = true;
  });

  const disposablesFromTexture = (texture: Texture) => keep(texture);

  const makeCanvasTexture = (
    width: number,
    height: number,
    draw: (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => void,
    repeatX = 1,
    repeatY = 1,
  ) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D canvas context unavailable");
    draw(ctx, canvas);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    return disposablesFromTexture(texture);
  };

  // Sky / underwater gradient used for both the background and reflections.
  const isUnderwater = sceneType === "reef";
  const skyTexture = makeCanvasTexture(1024, 512, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    if (isUnderwater) {
      gradient.addColorStop(0, mixHex(palette.skyBottom, "#ffffff", 0.24));
      gradient.addColorStop(0.5, mixHex(palette.skyBottom, palette.water ?? "#4f8f9a", 0.62));
      gradient.addColorStop(1, mixHex(palette.water ?? "#4f8f9a", "#071d2b", 0.62));
    } else {
      gradient.addColorStop(0, palette.skyTop);
      gradient.addColorStop(0.58, palette.skyBottom);
      gradient.addColorStop(1, palette.skyBottom);
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1024, 512);
    const glow = ctx.createRadialGradient(300, isUnderwater ? 40 : 170, 4, 300, isUnderwater ? 40 : 170, 190);
    glow.addColorStop(0, isUnderwater ? "rgba(220, 248, 255, 0.5)" : "rgba(255, 249, 230, 0.95)");
    glow.addColorStop(0.16, isUnderwater ? "rgba(160, 228, 240, 0.2)" : "rgba(255, 238, 198, 0.5)");
    glow.addColorStop(1, "rgba(255, 238, 198, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1024, 512);
  });
  skyTexture.mapping = THREE.EquirectangularReflectionMapping;
  scene.background = skyTexture;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = keep(pmrem.fromEquirectangular(skyTexture));
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();

  const sunDirection =
    sceneType === "desert"
      ? new THREE.Vector3(-0.48, 0.78, 0.4)
      : sceneType === "reef"
        ? new THREE.Vector3(-0.28, 0.9, 0.32)
        : sceneType === "alpine" || sceneType === "arctic" || sceneType === "antarctic"
          ? new THREE.Vector3(-0.64, 0.52, 0.56)
          : new THREE.Vector3(-0.56, 0.66, 0.5);
  sunDirection.normalize();

  const hemisphere = new THREE.HemisphereLight(palette.skyTop, palette.terrainDark, 0.8);
  scene.add(hemisphere);
  const sun = new THREE.DirectionalLight("#fff2dc", 2.35);
  sun.position.copy(sunDirection).multiplyScalar(115);
  sun.castShadow = true;
  sun.shadow.mapSize.set(isMobile ? 1024 : 1536, isMobile ? 1024 : 1536);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 260;
  sun.shadow.camera.left = -62;
  sun.shadow.camera.right = 62;
  sun.shadow.camera.top = 62;
  sun.shadow.camera.bottom = -62;
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.035;
  sun.target.position.set(0, 2, 0);
  scene.add(sun);
  scene.add(sun.target);
  const fill = new THREE.DirectionalLight(palette.skyBottom, 0.42);
  fill.position.set(55, 24, -48);
  scene.add(fill);

  const fogDensity =
    sceneType === "cloud-forest"
      ? 0.018
      : sceneType === "rainforest"
        ? 0.0135
        : sceneType === "mangrove" || sceneType === "wetland"
          ? 0.012
          : sceneType === "temperate-forest"
            ? 0.0135
            : sceneType === "desert"
              ? 0.0052
              : sceneType === "reef"
                ? 0.0026
                : sceneType === "alpine"
                  ? 0.0042
                  : sceneType === "arctic" || sceneType === "antarctic"
                    ? 0.0052
                    : 0.008;
  scene.fog = new THREE.FogExp2(
    sceneType === "reef" ? mixHex(palette.skyBottom, palette.water ?? "#4f8f9a", 0.55) : palette.skyBottom,
    fogDensity,
  );

  const color = (hex: string) => new THREE.Color(hex);
  const smooth = (value: number, min: number, max: number) => THREE.MathUtils.smoothstep(value, min, max);
  const terrainSize = 220;
  const terrainSegments = isMobile ? 112 : 156;
  const waterColor = palette.water ?? "#4f8f9a";
  const isForest =
    sceneType === "rainforest" || sceneType === "temperate-forest" || sceneType === "cloud-forest";
  const isPolar = sceneType === "arctic" || sceneType === "antarctic";
  const hasWater = isForest
    ? sceneType !== "cloud-forest"
    : sceneType === "wetland" || sceneType === "mangrove" || sceneType === "reef" || isPolar;

  let waterLevel = 0.55;
  let heightAt: (x: number, z: number) => number;
  let colorAt: (x: number, z: number, height: number, normalY: number) => Color;
  let groundRoughness = 0.94;
  let groundMetalness = 0;
  let cameraPosition = new THREE.Vector3(38, 28, 46);
  let cameraTarget = new THREE.Vector3(0, 5, 0);
  let valleyCenter: ((z: number) => number) | null = null;
  let addGlacierRibbon: (() => void) | null = null;

  if (sceneType === "desert") {
    const amplitude =
      slug === "gobi-desert"
        ? 8.5
        : slug === "atacama-desert"
          ? 7.2
          : slug === "mojave-desert"
            ? 9.5
            : 13.5;
    heightAt = (x, z) => {
      const warp = fbm(x * 0.017 + 1.7, z * 0.017 - 2.2, seed + 3, 3) * 8;
      const phase = x * (slug === "atacama-desert" ? 0.064 : 0.094) + z * 0.046 + warp * 0.12;
      const ridge = Math.pow(1 - Math.abs(Math.sin(phase)), 1.7);
      const broad = fbm(x * 0.027, z * 0.027, seed + 11, 4);
      const fine = (fbm(x * 0.14, z * 0.14, seed + 17, 2) - 0.5) * 0.8;
      return 1.3 + ridge * amplitude * (0.62 + broad * 0.55) + (broad - 0.4) * amplitude * 0.55 + fine;
    };
    const dark = color(palette.terrainDark);
    const mid = color(palette.terrain);
    const light = mid.clone().lerp(color("#fff0cf"), 0.3);
    colorAt = (x, z, height) => {
      const t = THREE.MathUtils.clamp(height / (amplitude * 1.75), 0, 1);
      const base = dark
        .clone()
        .lerp(mid, smooth(t, 0.04, 0.42))
        .lerp(light, smooth(t, 0.55, 0.98) * 0.72);
      const variation = fbm(x * 0.09, z * 0.09, seed + 23, 2) - 0.5;
      base.offsetHSL(0, 0, variation * 0.05);
      return base;
    };
    cameraPosition = new THREE.Vector3(42, 23, 47);
    cameraTarget = new THREE.Vector3(0, 8, 0);
    controls.maxPolarAngle = 1.44;
  } else if (isForest) {
    const isCloud = sceneType === "cloud-forest";
    const riverWidth =
      slug === "amazon-rainforest" ? 6.2 : slug === "congo-basin" ? 5.2 : 3.8;
    heightAt = (x, z) => {
      const broad = (fbm(x * 0.022, z * 0.022, seed + 2, 4) - 0.3) * (isCloud ? 10.5 : 7.2);
      const mid = (fbm(x * 0.06, z * 0.06, seed + 7, 3) - 0.5) * 2.3;
      const fine = (fbm(x * 0.18, z * 0.18, seed + 13, 2) - 0.5) * 0.75;
      let height = 4.1 + broad + mid + fine;
      if (!isCloud) {
        const center = Math.sin(x * 0.03 + (seed % 9)) * 8 + Math.sin(x * 0.065 + 1.3) * 3;
        const distance = Math.abs(z - center);
        height -= Math.exp(-(distance * distance) / (2 * riverWidth * riverWidth)) * 7.4;
      }
      return height;
    };
    waterLevel = 0.6;
    const dark = color(palette.terrainDark);
    const mid = color(palette.terrain);
    const earth = color(palette.strata);
    colorAt = (x, z, height, normalY) => {
      const base = earth.clone().lerp(mid, smooth(height, waterLevel + 0.1, waterLevel + 3.4));
      if (height < waterLevel + 0.9) base.lerp(dark, 0.5);
      if (normalY < 0.78) base.lerp(earth, 0.62);
      const variation = fbm(x * 0.1, z * 0.1, seed + 31, 2) - 0.5;
      base.offsetHSL((variation * 0.025), 0, variation * 0.08);
      return base;
    };
    cameraPosition = new THREE.Vector3(40, 28, 45);
    cameraTarget = new THREE.Vector3(0, 7, 0);
  } else if (sceneType === "wetland" || sceneType === "mangrove") {
    const isMangrove = sceneType === "mangrove";
    waterLevel = isMangrove ? 0.86 : 0.94;
    heightAt = (x, z) => {
      const base = (fbm(x * 0.036, z * 0.036, seed + 2, 4) - 0.5) * (isMangrove ? 3.6 : 4.1);
      const fine = (fbm(x * 0.12, z * 0.12, seed + 9, 2) - 0.5) * (isMangrove ? 0.5 : 0.75);
      return 0.55 + base + fine;
    };
    const mud = color(palette.strata);
    const grass = color(palette.terrain);
    const dark = color(palette.terrainDark);
    colorAt = (x, z, height, normalY) => {
      const base = mud.clone().lerp(grass, smooth(height, waterLevel - 0.3, waterLevel + 1.7));
      if (height < waterLevel + 0.25) base.lerp(dark, 0.45);
      if (normalY < 0.8) base.lerp(mud, 0.45);
      const variation = fbm(x * 0.15, z * 0.15, seed + 37, 2) - 0.5;
      base.offsetHSL(0, 0, variation * 0.06);
      return base;
    };
    cameraPosition = new THREE.Vector3(40, 25, 45);
    cameraTarget = new THREE.Vector3(0, 3, 0);
  } else if (sceneType === "alpine") {
    valleyCenter = (z) => Math.sin(z * 0.022 + (seed % 7)) * 9 + Math.sin(z * 0.055) * 3;
    heightAt = (x, z) => {
      const center = valleyCenter ? valleyCenter(z) : 0;
      const distance = Math.abs(x - center);
      const rise = 1 - Math.exp(-(distance * distance) / (2 * 22 * 22));
      const ridge = Math.pow(fbm(x * 0.038 + 3.1, z * 0.038 - 1.7, seed + 4, 5), 1.65);
      const crag = 1 - Math.abs(fbm(x * 0.075, z * 0.075, seed + 15, 4) * 2 - 1);
      const fine = (fbm(x * 0.2, z * 0.2, seed + 21, 2) - 0.5) * 2.1;
      let height = 1.45 + rise * (12 + ridge * 22 + crag * 10) + fine * (0.35 + rise);
      height -= Math.exp(-(distance * distance) / (2 * 5.6 * 5.6)) * 1.15;
      return height;
    };
    waterLevel = 0.1;
    groundRoughness = 0.72;
    groundMetalness = 0.02;
    const rock = color(palette.strata);
    const rockDark = color(palette.terrainDark);
    const grass = color(palette.terrain);
    const snow = color(palette.accent).lerp(color("#ffffff"), 0.58);
    const snowBlue = color("#dce9f2");
    colorAt = (x, z, height, normalY) => {
      const noise = fbm(x * 0.08, z * 0.08, seed + 41, 2);
      const snowLine = 18 + noise * 7;
      if (height > snowLine && normalY > 0.43) {
        return snow.clone().lerp(snowBlue, (noise - 0.5) * 0.45 + 0.18);
      }
      if (height < 6.8 && normalY > 0.62) {
        return grass.clone().lerp(rock, smooth(height, 3.4, 7));
      }
      let base = rockDark.clone().lerp(rock, smooth(height, 5, 27));
      if (normalY < 0.55) base = rockDark.clone().lerp(rock, 0.35 + noise * 0.5);
      const variation = fbm(x * 0.16, z * 0.16, seed + 43, 2) - 0.5;
      base.offsetHSL(0, 0, variation * 0.08);
      return base;
    };
    cameraPosition = new THREE.Vector3(41, 29, 52);
    cameraTarget = new THREE.Vector3(0, 13, 0);
    controls.maxPolarAngle = 1.42;
  } else if (isPolar) {
    const isAntarctic = sceneType === "antarctic";
    valleyCenter = (z) => Math.sin(z * 0.024 + (seed % 9)) * 7 + Math.sin(z * 0.05) * 2.5;
    heightAt = (x, z) => {
      const center = valleyCenter ? valleyCenter(z) : 0;
      const distance = Math.abs(x - center);
      const rise = 1 - Math.exp(-(distance * distance) / (2 * 24 * 24));
      const ridge = Math.pow(fbm(x * 0.04 + 2.1, z * 0.04 - 1.3, seed + 4, 5), 1.6);
      const fine = (fbm(x * 0.16, z * 0.16, seed + 11, 2) - 0.5) * 1.8;
      let height =
        1.2 + rise * (isAntarctic ? 12 : 10) + rise * ridge * (isAntarctic ? 25 : 28) + fine * (0.35 + rise * 0.8);
      const bay = Math.exp(-Math.pow((x - 39) / 26, 2) - Math.pow((z - 4) / 42, 2));
      height -= bay * 19;
      height -= Math.exp(-(distance * distance) / (2 * 7 * 7)) * 0.9;
      return height;
    };
    waterLevel = 0.62;
    groundRoughness = 0.58;
    groundMetalness = 0.04;
    const snow = color("#ffffff").lerp(color(palette.accent), 0.35);
    const ice = color(waterColor).lerp(color("#dff2f8"), 0.55);
    const rock = color(palette.strata ?? palette.terrainDark);
    const rockDark = color(palette.terrainDark);
    const tundra = color(palette.terrain);
    colorAt = (x, z, height, normalY) => {
      const noise = fbm(x * 0.08, z * 0.08, seed + 31, 2);
      if (height < waterLevel + 0.75) return rockDark.clone().lerp(tundra, 0.35);
      if (!isAntarctic && height < 5.5 && normalY > 0.7 && noise > 0.46) {
        return tundra.clone().lerp(snow, 0.12 + Math.max(0, height) / 12);
      }
      if (normalY < 0.52) return rockDark.clone().lerp(rock, 0.35 + 0.5 * noise);
      if (height < 2.8) return ice.clone().lerp(snow, smooth(height, -1, 2.6) * 0.55);
      return snow.clone().lerp(ice, Math.max(0, 0.42 - height / 42) + (noise - 0.5) * 0.08);
    };
    cameraPosition = new THREE.Vector3(45, 28, 50);
    cameraTarget = new THREE.Vector3(4, 8, 0);
    controls.maxPolarAngle = 1.42;
  } else if (sceneType === "reef") {
    waterLevel = 8.4;
    groundRoughness = 0.86;
    heightAt = (x, z) =>
      0.4 +
      (fbm(x * 0.045, z * 0.045, seed + 2, 4) - 0.35) * 2.8 +
      Math.sin(x * 0.06 + z * 0.04) * 0.4 +
      (fbm(x * 0.16, z * 0.16, seed + 9, 2) - 0.5) * 0.45;
    const sand = color(palette.terrain).lerp(color("#e4d4ab"), 0.62);
    const rock = color(palette.terrainDark);
    colorAt = (x, z, height, normalY) => {
      const base = sand.clone().lerp(rock, smooth(1.9 - height, 0.2, 2.4) * 0.45);
      if (normalY < 0.76) base.lerp(rock, 0.55);
      const variation = fbm(x * 0.11, z * 0.11, seed + 29, 2) - 0.5;
      base.offsetHSL((variation * 0.03), 0, variation * 0.08);
      return base;
    };
    cameraPosition = new THREE.Vector3(5, 6, 36);
    cameraTarget = new THREE.Vector3(0, 3.5, 0);
    controls.minDistance = 22;
    controls.maxDistance = 62;
    controls.minPolarAngle = 1.5;
    controls.maxPolarAngle = 1.565;
  } else {
    heightAt = (x, z) => 2 + fbm(x * 0.03, z * 0.03, seed + 2, 4) * 8;
    colorAt = (x, z, height) => color(palette.terrain).clone().lerp(color(palette.terrainDark), height / 12);
  }

  // Terrain geometry with vertex colours based on elevation and slope.
  const terrainGeometry = keep(
    new THREE.PlaneGeometry(terrainSize, terrainSize, terrainSegments, terrainSegments),
  );
  terrainGeometry.rotateX(-Math.PI / 2);
  const terrainPosition = terrainGeometry.attributes.position!;
  for (let index = 0; index < terrainPosition.count; index += 1) {
    const x = terrainPosition.getX(index);
    const z = terrainPosition.getZ(index);
    terrainPosition.setY(index, heightAt(x, z));
  }
  terrainGeometry.computeVertexNormals();
  const terrainNormal = terrainGeometry.attributes.normal!;
  const terrainColors = new Float32Array(terrainPosition.count * 3);
  const whiteColor = color("#ffffff");
  const colorBalance =
    sceneType === "desert"
      ? 0.08
      : isForest || sceneType === "wetland" || sceneType === "mangrove"
        ? 0.26
        : sceneType === "reef"
          ? 0.24
          : sceneType === "alpine"
            ? 0.02
            : 0.04;
  for (let index = 0; index < terrainPosition.count; index += 1) {
    const x = terrainPosition.getX(index);
    const z = terrainPosition.getZ(index);
    const height = terrainPosition.getY(index);
    const normalY = terrainNormal.getY(index);
    const vertexColor = colorAt(x, z, height, normalY).lerp(whiteColor, colorBalance);
    terrainColors[index * 3] = vertexColor.r;
    terrainColors[index * 3 + 1] = vertexColor.g;
    terrainColors[index * 3 + 2] = vertexColor.b;
  }
  terrainGeometry.setAttribute("color", new THREE.BufferAttribute(terrainColors, 3));

  const terrainNormalScale =
    sceneType === "desert" ? 0.055 : sceneType === "reef" ? 0.4 : sceneType === "alpine" ? 0.7 : isPolar ? 0.34 : 0.58;
  const terrainMaterial = keep(
    new THREE.MeshStandardMaterial({
      map: sceneType === "alpine" ? null : textures.map,
      normalMap: textures.normalMap,
      normalScale: new THREE.Vector2(terrainNormalScale, terrainNormalScale),
      vertexColors: true,
      roughness: groundRoughness,
      metalness: groundMetalness,
      envMapIntensity: 0.35,
    }),
  );
  const terrain = new THREE.Mesh(terrainGeometry, terrainMaterial);
  terrain.receiveShadow = true;
  scene.add(terrain);

  // Water plane (rivers, bogs, fjords, lagoon).
  let waterMesh: import("three").Mesh | null = null;
  let waterGeometry: PlaneGeometry | null = null;
  if (hasWater) {
    waterGeometry = keep(
      new THREE.PlaneGeometry(terrainSize, terrainSize, sceneType === "reef" ? 44 : 1, sceneType === "reef" ? 44 : 1),
    );
    waterGeometry.rotateX(-Math.PI / 2);
    const waterMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: color(waterColor),
        roughness: sceneType === "reef" ? 0.07 : 0.16,
        metalness: sceneType === "reef" ? 0.25 : 0.18,
        transparent: sceneType === "reef",
        opacity: sceneType === "reef" ? 0.15 : 0.94,
        envMapIntensity: sceneType === "reef" ? 1.2 : 0.8,
        depthWrite: sceneType !== "reef",
        side: sceneType === "reef" ? THREE.DoubleSide : THREE.FrontSide,
      }),
    );
    waterMesh = new THREE.Mesh(waterGeometry, waterMaterial);
    waterMesh.position.y = waterLevel;
    waterMesh.renderOrder = sceneType === "reef" ? 2 : 0;
    scene.add(waterMesh);
  }

  const dummy = new THREE.Object3D();
  const setInstanceColor = (mesh: InstancedMesh, index: number, instanceColor: Color) => {
    mesh.setColorAt(index, instanceColor);
  };

  const createRibbon = (centerFn: (z: number) => number, width: number, zMin: number, zMax: number, lift: number) => {
    const segments = 96;
    const across = 6;
    const vertices: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let row = 0; row <= segments; row += 1) {
      const progress = row / segments;
      const z = THREE.MathUtils.lerp(zMin, zMax, progress);
      const center = centerFn(z);
      const rowWidth = width * (0.82 + 0.18 * Math.sin(z * 0.045 + 1.4));
      for (let column = 0; column <= across; column += 1) {
        const acrossProgress = column / across;
        const x = center + (acrossProgress - 0.5) * rowWidth;
        const dome = Math.sin(acrossProgress * Math.PI) * 0.55;
        vertices.push(x, heightAt(x, z) + lift + dome, z);
        uvs.push(acrossProgress * 2, progress * 12);
      }
    }
    for (let row = 0; row < segments; row += 1) {
      for (let column = 0; column < across; column += 1) {
        const first = row * (across + 1) + column;
        const second = first + 1;
        const third = first + (across + 1);
        const fourth = third + 1;
        indices.push(first, third, second, second, third, fourth);
      }
    }
    const geometry = keep(new THREE.BufferGeometry());
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  };

  const makeIceTexture = () =>
    makeCanvasTexture(
      128,
      128,
      (ctx) => {
        const gradient = ctx.createLinearGradient(0, 0, 0, 128);
        gradient.addColorStop(0, "#eef7fb");
        gradient.addColorStop(1, "#bad7e7");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 128, 128);
        const random = mulberry32(seed + 301);
        for (let index = 0; index < 32; index += 1) {
          ctx.strokeStyle = `rgba(67, 108, 132, ${0.15 + random() * 0.3})`;
          ctx.lineWidth = 0.6 + random() * 1.3;
          ctx.beginPath();
          const x = random() * 128;
          ctx.moveTo(x, 0);
          ctx.bezierCurveTo(x + (random() - 0.5) * 20, 42, x + (random() - 0.5) * 22, 86, x + (random() - 0.5) * 18, 128);
          ctx.stroke();
        }
        for (let index = 0; index < 20; index += 1) {
          ctx.fillStyle = "rgba(255,255,255,0.25)";
          ctx.fillRect(random() * 128, random() * 128, 20 + random() * 30, 1);
        }
      },
      1,
      1,
    );

  const createCardClusterGeometry = (planeCount: number, centered: boolean) => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const bottom = centered ? -0.5 : 0;
    const top = centered ? 0.5 : 1;
    for (let plane = 0; plane < planeCount; plane += 1) {
      const angle = (Math.PI / planeCount) * plane;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const base = positions.length / 3;
      const corners = [
        [-0.5, bottom],
        [0.5, bottom],
        [0.5, top],
        [-0.5, top],
      ] as const;
      for (const [x, y] of corners) {
        positions.push(x * cos, y, x * sin);
      }
      uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    const geometry = keep(new THREE.BufferGeometry());
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  };

  const drawLeafShape = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    length: number,
    width: number,
    angle: number,
    fill: string,
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(length * 0.28, -width, length * 0.78, -width * 0.72, length, 0);
    ctx.bezierCurveTo(length * 0.78, width * 0.72, length * 0.28, width, 0, 0);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = "rgba(16, 30, 16, 0.34)";
    ctx.lineWidth = Math.max(0.7, length * 0.025);
    ctx.beginPath();
    ctx.moveTo(length * 0.04, 0);
    ctx.lineTo(length * 0.92, 0);
    ctx.stroke();
    ctx.restore();
  };

  const makeLeafClusterTexture = () => {
    const texture = makeCanvasTexture(512, 512, (ctx) => {
      ctx.clearRect(0, 0, 512, 512);
      const random = mulberry32(seed + 1401);
      const leafColors = [
        mixHex(palette.terrainDark, "#0b1b10", 0.32),
        palette.terrain,
        mixHex(palette.terrain, "#d5e8a4", 0.34),
        mixHex(palette.accent, "#d7e8ad", 0.42),
        mixHex(palette.terrainDark, palette.terrain, 0.55),
      ];
      ctx.lineCap = "round";
      ctx.strokeStyle = mixHex(palette.strata, "#24160e", 0.45);
      for (let branch = 0; branch < 9; branch += 1) {
        const angle = (branch / 9) * Math.PI * 2 + random() * 0.5;
        const length = 120 + random() * 105;
        ctx.lineWidth = 3 + random() * 3;
        ctx.beginPath();
        ctx.moveTo(256, 256);
        ctx.quadraticCurveTo(
          256 + Math.cos(angle + 0.25) * length * 0.55,
          256 + Math.sin(angle + 0.25) * length * 0.55,
          256 + Math.cos(angle) * length,
          256 + Math.sin(angle) * length,
        );
        ctx.stroke();
      }
      // Darker foliage behind, brighter sunlit leaves in front.
      for (let layer = 0; layer < 3; layer += 1) {
        const leaves = layer === 0 ? 105 : layer === 1 ? 95 : 70;
        for (let index = 0; index < leaves; index += 1) {
          const angle = random() * Math.PI * 2;
          const radius = Math.sqrt(random()) * (layer === 2 ? 168 : 190);
          const x = 256 + Math.cos(angle) * radius;
          const y = 256 + Math.sin(angle) * radius;
          const length = (layer === 0 ? 24 : layer === 1 ? 28 : 22) + random() * 16;
          const width = length * (0.28 + random() * 0.14);
          const leafAngle = angle + (random() - 0.5) * 1.7 + (layer === 2 ? 0.3 : 0);
          const colorPool =
            layer === 0 ? leafColors.slice(0, 2) : layer === 1 ? leafColors.slice(1, 4) : leafColors.slice(2, 5);
          const color = colorPool[Math.floor(random() * colorPool.length)] ?? palette.terrain;
          ctx.globalAlpha = layer === 0 ? 0.96 : 0.94;
          drawLeafShape(ctx, x, y, length, width, leafAngle, color);
          if (layer === 1 && random() > 0.55) {
            ctx.globalAlpha = 0.22;
            drawLeafShape(ctx, x + 2, y - 2, length * 0.8, width * 0.5, leafAngle, "#f0f8d0");
          }
        }
      }
      ctx.globalAlpha = 1;
    });
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  };

  const makeConiferTexture = () => {
    const texture = makeCanvasTexture(256, 512, (ctx) => {
      ctx.clearRect(0, 0, 256, 512);
      const random = mulberry32(seed + 1501);
      const colors = [
        mixHex(palette.terrainDark, "#07140c", 0.38),
        palette.terrainDark,
        mixHex(palette.terrainDark, palette.terrain, 0.45),
        mixHex(palette.terrain, "#b7d28f", 0.22),
      ];
      ctx.strokeStyle = mixHex(palette.strata, "#23150d", 0.45);
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(128, 504);
      ctx.lineTo(128, 38);
      ctx.stroke();
      for (let layer = 0; layer < 28; layer += 1) {
        const progress = layer / 27;
        const y = 478 - progress * 420;
        const span = (1 - progress * 0.86) * 108 + 6;
        for (const side of [-1, 1]) {
          const droop = 5 + (1 - progress) * 17;
          ctx.strokeStyle = mixHex(palette.strata, "#2a1a10", 0.4);
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.moveTo(128, y);
          ctx.quadraticCurveTo(128 + side * span * 0.55, y + 2, 128 + side * span, y + droop);
          ctx.stroke();
          const needles = Math.max(5, Math.round(span / 7));
          for (let needle = 0; needle < needles; needle += 1) {
            const along = (needle + random() * 0.8) / needles;
            const nx = 128 + side * span * along;
            const ny = y + Math.sin(along * Math.PI * 0.5) * droop;
            const length = 7 + random() * 11 + (1 - progress) * 4;
            const width = length * (0.2 + random() * 0.12);
            const angle = side > 0 ? 0.5 + along * 0.55 + (random() - 0.5) * 0.4 : Math.PI - 0.5 - along * 0.55 + (random() - 0.5) * 0.4;
            drawLeafShape(ctx, nx, ny, length, width, angle, colors[Math.floor(random() * colors.length)] ?? colors[1]!);
          }
        }
      }
      // Crown tip
      for (let tip = 0; tip < 10; tip += 1) {
        const angle = -Math.PI / 2 + (random() - 0.5) * 1.3;
        drawLeafShape(ctx, 128, 66 + random() * 28, 12 + random() * 10, 3, angle, colors[2]!);
      }
    });
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  };

  const makeGrassTexture = () => {
    const texture = makeCanvasTexture(256, 256, (ctx) => {
      ctx.clearRect(0, 0, 256, 256);
      const random = mulberry32(seed + 1601);
      const colors = [
        mixHex(palette.terrain, "#1e3418", 0.28),
        palette.terrain,
        mixHex(palette.terrain, "#d6df8a", 0.36),
        mixHex(palette.accent, palette.terrain, 0.55),
      ];
      ctx.lineCap = "round";
      for (let blade = 0; blade < 125; blade += 1) {
        const baseX = 128 + (random() - 0.5) * 104;
        const baseY = 252;
        const height = 48 + random() * 148;
        const bend = (random() - 0.5) * 78;
        ctx.beginPath();
        ctx.moveTo(baseX, baseY);
        ctx.quadraticCurveTo(baseX + bend * 0.25, baseY - height * 0.55, baseX + bend, baseY - height);
        ctx.strokeStyle = colors[Math.floor(random() * colors.length)] ?? colors[1]!;
        ctx.lineWidth = 1.8 + random() * 3.4;
        ctx.globalAlpha = 0.9;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  };

  const leafClusterGeometry = createCardClusterGeometry(3, true);
  const leafTexture = makeLeafClusterTexture();
  const leafMaterial = keep(
    new THREE.MeshStandardMaterial({
      map: leafTexture,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.84,
      metalness: 0,
      envMapIntensity: 0.22,
    }),
  );
  const leafDepthMaterial = keep(
    new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: leafTexture,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
    }),
  );
  const grassTexture = sceneType === "wetland" ? makeGrassTexture() : null;
  const grassMaterial = grassTexture
    ? keep(
        new THREE.MeshStandardMaterial({
          map: grassTexture,
          alphaTest: 0.28,
          side: THREE.DoubleSide,
          roughness: 0.94,
          metalness: 0,
        }),
      )
    : null;
  const coniferTexture = sceneType === "alpine" ? makeConiferTexture() : null;
  const coniferMaterial = coniferTexture
    ? keep(
        new THREE.MeshStandardMaterial({
          map: coniferTexture,
          alphaTest: 0.3,
          side: THREE.DoubleSide,
          roughness: 0.9,
          metalness: 0,
          envMapIntensity: 0.18,
        }),
      )
    : null;
  const coniferDepthMaterial = coniferTexture
    ? keep(
        new THREE.MeshDepthMaterial({
          depthPacking: THREE.RGBADepthPacking,
          map: coniferTexture,
          alphaTest: 0.3,
          side: THREE.DoubleSide,
        }),
      )
    : null;

  if (sceneType === "alpine" || isPolar) {
    addGlacierRibbon = () => {
      if (!valleyCenter) return;
      const width = sceneType === "alpine" ? 17 : sceneType === "antarctic" ? 14 : 11;
      const geometry = createRibbon(valleyCenter, width, -98, 98, 0.32);
      const material = keep(
        new THREE.MeshStandardMaterial({
          map: makeIceTexture(),
          color: "#ffffff",
          roughness: sceneType === "alpine" ? 0.24 : 0.3,
          metalness: 0.05,
          envMapIntensity: 1.25,
        }),
      );
      const glacier = new THREE.Mesh(geometry, material);
      glacier.receiveShadow = true;
      scene.add(glacier);
    };
    addGlacierRibbon();
  }

  // Shared instancing helpers.
  const createInstanced = (
    geometry: BufferGeometry,
    material: Material,
    count: number,
    castShadow = true,
    receiveShadow = false,
  ) => {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };

  const scatterOnGround = (
    count: number,
    radius: number,
    minHeight: number,
    maxSlope: number,
    random: () => number,
  ) => {
    const points: { x: number; z: number; y: number; rand: number }[] = [];
    let attempts = 0;
    while (points.length < count && attempts < count * 18) {
      attempts += 1;
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * radius;
      const x = Math.cos(angle) * distance;
      const z = Math.sin(angle) * distance;
      const y = heightAt(x, z);
      if (y < minHeight) continue;
      const slopeX = heightAt(x + 1.2, z) - heightAt(x - 1.2, z);
      const slopeZ = heightAt(x, z + 1.2) - heightAt(x, z - 1.2);
      if (Math.hypot(slopeX, slopeZ) / 2.4 > maxSlope) continue;
      points.push({ x, z, y, rand: random() });
    }
    return points;
  };

  // Decorations per ecosystem.
  if (sceneType === "desert") {
    const random = mulberry32(seed + 601);
    const rockCount =
      slug === "atacama-desert" ? 240 : slug === "gobi-desert" ? 180 : slug === "mojave-desert" ? 135 : 70;
    const rocks = scatterOnGround(Math.round(rockCount * quality), 68, -10, 20, random);
    if (rocks.length > 0) {
      const geometry = keep(new THREE.DodecahedronGeometry(1, 1));
      const material = keep(
        new THREE.MeshStandardMaterial({
          color: "#ffffff",
          roughness: 0.96,
          metalness: 0,
          envMapIntensity: 0.25,
          normalMap: textures.rockNormalMap,
          normalScale: new THREE.Vector2(0.55, 0.55),
        }),
      );
      const mesh = createInstanced(geometry, material, rocks.length, true, true);
      const strata = color(palette.strata);
      const dark = color(palette.terrainDark);
      rocks.forEach((point, index) => {
        const scale = 0.2 + point.rand * (slug === "atacama-desert" ? 1.15 : 0.7);
        dummy.position.set(point.x, point.y + scale * 0.08, point.z);
        dummy.rotation.set(point.rand * 3, point.rand * 6, point.rand * 2);
        dummy.scale.set(scale * (0.8 + point.rand * 0.9), scale * (0.45 + point.rand * 0.5), scale * (0.8 + point.rand * 0.9));
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
        setInstanceColor(mesh, index, dark.clone().lerp(strata, 0.25 + point.rand * 0.6).lerp(whiteColor, 0.14));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    const shrubSpecies = slug === "gobi-desert" || slug === "mojave-desert" || slug === "atacama-desert";
    if (shrubSpecies) {
      const shrubs = scatterOnGround(Math.round((slug === "gobi-desert" ? 230 : 150) * quality), 62, -3, 12, random);
      if (shrubs.length > 0) {
        const mesh = createInstanced(leafClusterGeometry, leafMaterial, shrubs.length, true, false);
        mesh.customDepthMaterial = leafDepthMaterial;
        shrubs.forEach((point, index) => {
          const width = 1.15 + point.rand * 1.35;
          const height = width * (0.7 + ((point.rand * 5) % 1) * 0.3);
          dummy.position.set(point.x, point.y + height * 0.42, point.z);
          dummy.rotation.set(0, point.rand * 6, 0);
          dummy.scale.set(width, height, width);
          dummy.updateMatrix();
          mesh.setMatrixAt(index, dummy.matrix);
          const tint = new THREE.Color().setHSL(
            0.13 + (point.rand - 0.5) * 0.06,
            0.22 + ((point.rand * 3) % 1) * 0.18,
            0.7 + ((point.rand * 7) % 1) * 0.22,
          );
          setInstanceColor(mesh, index, tint);
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    }
  }

  if (isForest || sceneType === "wetland" || sceneType === "mangrove") {
    const counts: Record<string, number> = {
      "amazon-rainforest": 640,
      "congo-basin": 620,
      "borneo-rainforest": 600,
      "daintree-rainforest": 580,
      "new-guinea-rainforest": 560,
      "olympic-national-park": 540,
      "tongass-national-forest": 520,
      "bialowieza-forest": 530,
      fiordland: 500,
      "monteverde-cloud-forest": 440,
      pantanal: 95,
      sundarbans: 185,
    };
    const targetCount = Math.round((counts[slug] ?? 520) * quality);
    const minTreeHeight = waterLevel + (sceneType === "wetland" || sceneType === "mangrove" ? 0.75 : 0.95);
    const random = mulberry32(seed + 701);
    const trees = scatterOnGround(targetCount, 53, minTreeHeight, sceneType === "cloud-forest" ? 1.55 : 1.2, random);
    const trunkHeight = sceneType === "mangrove" ? 4.4 : sceneType === "wetland" ? 4.0 : sceneType === "cloud-forest" ? 4.5 : 5.0;
    if (trees.length > 0) {
      const trunkGeometry = keep(new THREE.CylinderGeometry(0.13, 0.3, 1, 7, 1));
      trunkGeometry.translate(0, 0.5, 0);
      const trunkMaterial = keep(
        new THREE.MeshStandardMaterial({
          color: color(palette.strata).lerp(color("#2a1b11"), 0.5),
          roughness: 1,
          metalness: 0,
        }),
      );
      const trunks = createInstanced(trunkGeometry, trunkMaterial, trees.length, true, false);

      const clustersPerTree = sceneType === "cloud-forest" ? 2 : isForest ? 3 : 2;
      const canopyMesh = createInstanced(leafClusterGeometry, leafMaterial, trees.length * clustersPerTree, true, false);
      canopyMesh.customDepthMaterial = leafDepthMaterial;
      let clusterIndex = 0;
      trees.forEach((tree, treeIndex) => {
        const scale = 0.72 + tree.rand * 0.68;
        const tall = isForest && treeIndex % 13 === 0 ? 1.32 + tree.rand * 0.34 : 1;
        const height = trunkHeight * scale * tall;
        dummy.position.set(tree.x, tree.y - 0.1, tree.z);
        dummy.rotation.set(0, tree.rand * Math.PI * 2, 0);
        dummy.scale.set(scale * 0.9, height, scale * 0.9);
        dummy.updateMatrix();
        trunks.setMatrixAt(treeIndex, dummy.matrix);

        for (let cluster = 0; cluster < clustersPerTree; cluster += 1) {
          const angle = tree.rand * Math.PI * 2 + cluster * 2.25;
          const spread = cluster === 0 ? 0 : (0.65 + ((tree.rand + cluster * 0.31) % 1)) * scale * 1.15;
          const width =
            (isForest ? 4.5 : 3.7) *
            scale *
            (0.85 + ((tree.rand + cluster * 0.23) % 1) * 0.35) *
            (cluster === 0 ? 1.12 : 0.9) *
            (tall > 1 ? 1.2 : 1);
          const cardHeight = width * (0.98 + ((tree.rand + cluster * 0.41) % 1) * 0.24);
          const centerY =
            tree.y +
            height * 0.83 +
            (cluster === 0 ? 0.15 * scale : (((tree.rand + cluster * 0.19) % 1) - 0.42) * height * 0.25);
          dummy.position.set(
            tree.x + Math.cos(angle) * spread,
            centerY,
            tree.z + Math.sin(angle) * spread,
          );
          dummy.rotation.set(0, angle + tree.rand * 6, 0);
          dummy.scale.set(width, cardHeight, width);
          dummy.updateMatrix();
          canopyMesh.setMatrixAt(clusterIndex, dummy.matrix);
          const tint = new THREE.Color().setHSL(
            0.255 + (tree.rand - 0.5) * 0.055,
            0.17 + ((tree.rand + cluster * 0.37) % 1) * 0.16,
            0.78 + ((tree.rand + cluster * 0.53) % 1) * 0.18,
          );
          setInstanceColor(canopyMesh, clusterIndex, tint);
          clusterIndex += 1;
        }
      });
      trunks.instanceMatrix.needsUpdate = true;
      canopyMesh.instanceMatrix.needsUpdate = true;
      if (canopyMesh.instanceColor) canopyMesh.instanceColor.needsUpdate = true;

      // Low understory foliage fills the gaps between trunks with real leaf silhouettes.
      if (isForest) {
        const undergrowthCount = Math.round((sceneType === "cloud-forest" ? 250 : 360) * quality);
        const undergrowth = scatterOnGround(undergrowthCount, 50, minTreeHeight - 0.25, 2.3, random);
        if (undergrowth.length > 0) {
          const mesh = createInstanced(leafClusterGeometry, leafMaterial, undergrowth.length, false, false);
          undergrowth.forEach((point, index) => {
            const width = 1.5 + point.rand * 1.55;
            const height = width * (0.72 + ((point.rand * 7) % 1) * 0.3);
            dummy.position.set(point.x, point.y + height * 0.42, point.z);
            dummy.rotation.set(0, point.rand * 6, 0);
            dummy.scale.set(width, height, width);
            dummy.updateMatrix();
            mesh.setMatrixAt(index, dummy.matrix);
            const tint = new THREE.Color().setHSL(
              0.265 + (point.rand - 0.5) * 0.06,
              0.2 + ((point.rand * 3) % 1) * 0.14,
              0.55 + ((point.rand * 5) % 1) * 0.2,
            );
            setInstanceColor(mesh, index, tint);
          });
          mesh.instanceMatrix.needsUpdate = true;
          if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        }
      }
    }

    if (sceneType === "wetland" && grassMaterial) {
      const grassRandom = mulberry32(seed + 811);
      const grassCount = Math.round(1500 * quality);
      const grassPoints = scatterOnGround(grassCount, 52, waterLevel - 0.2, 3.5, grassRandom);
      if (grassPoints.length > 0) {
        const grassGeometry = createCardClusterGeometry(2, false);
        const mesh = createInstanced(grassGeometry, grassMaterial, grassPoints.length, false, false);
        const green = color(palette.terrain);
        const accent = color(palette.accent);
        grassPoints.forEach((point, index) => {
          const width = 1.1 + point.rand * 1.45;
          const height = 0.75 + ((point.rand * 7) % 1) * 1.2;
          dummy.position.set(point.x, Math.max(point.y, waterLevel - 0.06), point.z);
          dummy.rotation.set(0, point.rand * 6, 0);
          dummy.scale.set(width, height, width);
          dummy.updateMatrix();
          mesh.setMatrixAt(index, dummy.matrix);
          setInstanceColor(
            mesh,
            index,
            green.clone().lerp(accent, point.rand * 0.3).offsetHSL(0, 0, (point.rand - 0.5) * 0.12),
          );
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
      const floatingGeometry = keep(new THREE.CircleGeometry(0.62, 10));
      floatingGeometry.rotateX(-Math.PI / 2);
      const floatingMaterial = keep(
        new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, side: THREE.DoubleSide }),
      );
      const floatingCount = Math.round(330 * quality);
      const floating = createInstanced(floatingGeometry, floatingMaterial, floatingCount, false, false);
      const floaterRandom = mulberry32(seed + 821);
      const padColor = color(palette.terrain).lerp(color(palette.accent), 0.18);
      for (let index = 0; index < floatingCount; index += 1) {
        const x = (floaterRandom() - 0.5) * 88;
        const z = (floaterRandom() - 0.5) * 88;
        dummy.position.set(x, waterLevel + 0.035 + floaterRandom() * 0.02, z);
        dummy.rotation.set(0, floaterRandom() * 6, 0);
        const scale = 0.35 + floaterRandom() * 0.7;
        dummy.scale.set(scale, 1, scale);
        dummy.updateMatrix();
        floating.setMatrixAt(index, dummy.matrix);
        setInstanceColor(floating, index, padColor.clone().offsetHSL(0, 0, (floaterRandom() - 0.5) * 0.12));
      }
      floating.instanceMatrix.needsUpdate = true;
      if (floating.instanceColor) floating.instanceColor.needsUpdate = true;
    }
  }

  if (sceneType === "alpine") {
    const random = mulberry32(seed + 901);
    const points = scatterOnGround(Math.round(310 * quality), 50, 2.0, 1.1, random).filter(
      (point) => point.y > 2.1 && point.y < 15.5,
    );
    if (points.length > 0 && coniferMaterial && coniferDepthMaterial) {
      const cardGeometry = createCardClusterGeometry(3, false);
      const mesh = createInstanced(cardGeometry, coniferMaterial, points.length, true, false);
      mesh.customDepthMaterial = coniferDepthMaterial;
      points.forEach((point, index) => {
        const width = 2.2 + point.rand * 2.2;
        const height = 4.4 + point.rand * 4.4;
        dummy.position.set(point.x, point.y - 0.06, point.z);
        dummy.rotation.set(0, point.rand * 6, 0);
        dummy.scale.set(width, height, width);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
        const tint = new THREE.Color().setHSL(
          0.3 + (point.rand - 0.5) * 0.05,
          0.16 + ((point.rand * 3) % 1) * 0.14,
          0.72 + ((point.rand * 5) % 1) * 0.2,
        );
        setInstanceColor(mesh, index, tint);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    const rockRandom = mulberry32(seed + 911);
    const rockPoints = scatterOnGround(Math.round(190 * quality), 58, 4, 3, rockRandom).filter(
      (point) => point.y < 18,
    );
    if (rockPoints.length > 0) {
      const geometry = keep(new THREE.DodecahedronGeometry(1, 0));
      const material = keep(
        new THREE.MeshStandardMaterial({
          color: "#ffffff",
          roughness: 0.95,
          normalMap: textures.rockNormalMap,
          normalScale: new THREE.Vector2(0.6, 0.6),
        }),
      );
      const mesh = createInstanced(geometry, material, rockPoints.length, true, true);
      const rock = color(palette.strata);
      const dark = color(palette.terrainDark);
      rockPoints.forEach((point, index) => {
        const scale = 0.12 + point.rand * 0.46;
        dummy.position.set(point.x, point.y + scale * 0.08, point.z);
        dummy.rotation.set(point.rand * 3, point.rand * 6, point.rand * 2);
        dummy.scale.set(
          scale * (0.8 + point.rand * 0.9),
          scale * (0.45 + point.rand * 0.5),
          scale * (0.8 + point.rand * 0.9),
        );
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
        setInstanceColor(mesh, index, dark.clone().lerp(rock, 0.25 + point.rand * 0.55).lerp(whiteColor, 0.03));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  if (isPolar) {
    // Floating icebergs in the bay.
    const random = mulberry32(seed + 1001);
    const icebergCount = Math.round(26 * quality);
    const geometry = keep(new THREE.IcosahedronGeometry(1, 1));
    const material = keep(
      new THREE.MeshStandardMaterial({
        color: "#ffffff",
        roughness: 0.32,
        metalness: 0.02,
        envMapIntensity: 1.1,
      }),
    );
    const mesh = createInstanced(geometry, material, icebergCount, true, true);
    const iceWhite = color("#f4fbfd");
    const iceBlue = color("#a8d4e6");
    for (let index = 0; index < icebergCount; index += 1) {
      const x = 22 + random() * 48;
      const z = -34 + random() * 72;
      const ground = heightAt(x, z);
      const scale = 1.4 + random() * 3.2;
      dummy.position.set(x, waterLevel + Math.max(0, -ground) * 0.1 + scale * 0.22, z);
      dummy.rotation.set(random() * 0.3, random() * 6, random() * 0.2);
      dummy.scale.set(scale * (0.9 + random() * 0.6), scale * (0.45 + random() * 0.45), scale * (0.9 + random() * 0.6));
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      setInstanceColor(mesh, index, iceWhite.clone().lerp(iceBlue, 0.15 + random() * 0.55));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }

  // Reef coral garden and fish school.
  let fishMesh: InstancedMesh | null = null;
  let fishData: { angle: number; radius: number; y: number; speed: number; size: number; phase: number }[] = [];
  const coralColors = [palette.accent, "#b95735", "#a63f66", "#2f7d70", "#b28f3d", "#66498c"];
  if (sceneType === "reef") {
    const random = mulberry32(seed + 1101);
    const clusters = scatterOnGround(Math.round(185 * quality), 46, -1.4, 5, random);
    const branchGeometry = keep(new THREE.CylinderGeometry(0.12, 0.32, 1.8, 5, 1));
    branchGeometry.translate(0, 0.9, 0);
    const branchMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: "#ffffff",
        roughness: 0.66,
        metalness: 0.02,
        envMapIntensity: 0.45,
        normalMap: textures.rockNormalMap,
        normalScale: new THREE.Vector2(0.35, 0.35),
      }),
    );
    const branchCount = clusters.length * 4;
    const branches = createInstanced(branchGeometry, branchMaterial, Math.max(1, branchCount), true, false);
    const secondaryGeometry = keep(new THREE.CylinderGeometry(0.07, 0.15, 1.05, 4, 1));
    secondaryGeometry.translate(0, 0.525, 0);
    const secondaryMesh = createInstanced(
      secondaryGeometry,
      branchMaterial,
      Math.max(1, clusters.length * 8),
      true,
      false,
    );
    const primaryTop = new THREE.Vector3();
    const primaryOrigin = new THREE.Vector3();
    let branchIndex = 0;
    let secondaryIndex = 0;
    clusters.forEach((cluster, clusterIndex) => {
      const clusterColor = color(coralColors[clusterIndex % coralColors.length] ?? "#e7c56d");
      const branchTotal = clusterIndex % 5 === 4 ? 0 : 4;
      for (let branch = 0; branch < branchTotal; branch += 1) {
        const angle = cluster.rand * 6 + branch * 1.65;
        const lean = 0.24 + ((cluster.rand + branch * 0.23) % 1) * 0.58;
        const scale = 0.55 + ((cluster.rand + branch * 0.31) % 1) * 1.15;
        const originX = cluster.x + Math.cos(angle) * 0.55 * scale;
        const originY = cluster.y - 0.08;
        const originZ = cluster.z + Math.sin(angle) * 0.55 * scale;
        dummy.position.set(originX, originY, originZ);
        dummy.rotation.set(Math.sin(angle) * lean, angle, Math.cos(angle) * lean);
        dummy.scale.set(scale, scale * (0.85 + ((cluster.rand + branch * 0.17) % 1) * 0.7), scale);
        dummy.updateMatrix();
        branches.setMatrixAt(branchIndex, dummy.matrix);
        const primaryColor = clusterColor
          .clone()
          .offsetHSL(((cluster.rand + branch * 0.13) % 1 - 0.5) * 0.035, 0.02, (cluster.rand - 0.5) * 0.14);
        setInstanceColor(branches, branchIndex, primaryColor);
        branchIndex += 1;

        primaryTop.set(0, 1, 0).applyMatrix4(dummy.matrix);
        primaryOrigin.set(originX, originY, originZ);
        for (let sub = 0; sub < 2; sub += 1) {
          const t = 0.36 + sub * 0.3 + ((cluster.rand + branch * 0.19) % 1) * 0.12;
          const subAngle = angle + (sub === 0 ? 1 : -1) * (0.55 + ((cluster.rand + branch * 0.29) % 1) * 0.45);
          const subLean = 0.65 + ((cluster.rand + sub * 0.37) % 1) * 0.35;
          const subScale = scale * (0.62 + ((cluster.rand + sub * 0.43) % 1) * 0.32);
          dummy.position.set(
            THREE.MathUtils.lerp(primaryOrigin.x, primaryTop.x, t) + Math.cos(subAngle) * 0.14 * scale,
            THREE.MathUtils.lerp(primaryOrigin.y, primaryTop.y, t),
            THREE.MathUtils.lerp(primaryOrigin.z, primaryTop.z, t) + Math.sin(subAngle) * 0.14 * scale,
          );
          dummy.rotation.set(Math.sin(subAngle) * subLean, subAngle, Math.cos(subAngle) * subLean);
          dummy.scale.set(subScale * 0.9, subScale, subScale * 0.9);
          dummy.updateMatrix();
          secondaryMesh.setMatrixAt(secondaryIndex, dummy.matrix);
          setInstanceColor(
            secondaryMesh,
            secondaryIndex,
            primaryColor.clone().offsetHSL(0, 0, 0.02 + ((cluster.rand + sub * 0.53) % 1) * 0.05),
          );
          secondaryIndex += 1;
        }
      }
    });
    branches.count = branchIndex;
    secondaryMesh.count = secondaryIndex;
    branches.instanceMatrix.needsUpdate = true;
    secondaryMesh.instanceMatrix.needsUpdate = true;
    if (branches.instanceColor) branches.instanceColor.needsUpdate = true;
    if (secondaryMesh.instanceColor) secondaryMesh.instanceColor.needsUpdate = true;

    // Table and boulder corals.
    const tableGeometry = keep(new THREE.CylinderGeometry(1.4, 0.76, 0.28, 11, 1));
    const tableMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: "#ffffff",
        roughness: 0.7,
        metalness: 0.02,
        envMapIntensity: 0.35,
        normalMap: textures.rockNormalMap,
        normalScale: new THREE.Vector2(0.3, 0.3),
      }),
    );
    const tableCount = Math.max(1, Math.round(clusters.length * 0.45));
    const tables = createInstanced(tableGeometry, tableMaterial, tableCount, true, false);
    const boulderGeometry = keep(new THREE.SphereGeometry(0.92, 9, 6));
    const boulderMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: "#ffffff",
        roughness: 0.76,
        metalness: 0,
        envMapIntensity: 0.3,
        normalMap: textures.rockNormalMap,
        normalScale: new THREE.Vector2(0.4, 0.4),
      }),
    );
    const boulderCount = Math.max(1, Math.round(clusters.length * 0.55));
    const boulders = createInstanced(boulderGeometry, boulderMaterial, boulderCount, true, false);
    let tableIndex = 0;
    let boulderIndex = 0;
    clusters.forEach((cluster, clusterIndex) => {
      const useTable = clusterIndex % 9 === 0 || clusterIndex % 9 === 4;
      const clusterColor = color(coralColors[(clusterIndex + 2) % coralColors.length] ?? "#e7c56d");
      if (useTable && tableIndex < tableCount) {
        const scale = 0.7 + cluster.rand * 0.85;
        dummy.position.set(cluster.x, cluster.y + 0.35 + scale * 0.12, cluster.z);
        dummy.rotation.set(0, cluster.rand * 6, 0);
        dummy.scale.set(scale, scale * (0.7 + cluster.rand * 0.5), scale);
        dummy.updateMatrix();
        tables.setMatrixAt(tableIndex, dummy.matrix);
        setInstanceColor(tables, tableIndex, clusterColor.clone().offsetHSL(0, 0, 0.05));
        tableIndex += 1;
      } else if (boulderIndex < boulderCount) {
        const scale = 0.55 + cluster.rand * 0.9;
        dummy.position.set(cluster.x, cluster.y + scale * 0.32, cluster.z);
        dummy.rotation.set(0, cluster.rand * 6, 0);
        dummy.scale.set(scale, scale * (0.55 + cluster.rand * 0.35), scale);
        dummy.updateMatrix();
        boulders.setMatrixAt(boulderIndex, dummy.matrix);
        setInstanceColor(boulders, boulderIndex, clusterColor.clone().offsetHSL(0, 0, -0.02 + cluster.rand * 0.08));
        boulderIndex += 1;
      }
    });
    tables.count = tableIndex;
    boulders.count = boulderIndex;
    tables.instanceMatrix.needsUpdate = true;
    boulders.instanceMatrix.needsUpdate = true;
    if (tables.instanceColor) tables.instanceColor.needsUpdate = true;
    if (boulders.instanceColor) boulders.instanceColor.needsUpdate = true;

    // Small reef fish as one instanced school.
    const fishCount = Math.round(72 * quality);
    const fishGeometry = keep(new THREE.ConeGeometry(0.12, 0.62, 5, 1));
    fishGeometry.rotateZ(-Math.PI / 2);
    const fishMaterial = keep(
      new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.55, metalness: 0.15, envMapIntensity: 0.4 }),
    );
    fishMesh = createInstanced(fishGeometry, fishMaterial, fishCount, true, false);
    const fishRandom = mulberry32(seed + 1201);
    const fishPalette = [color("#f1c66f"), color("#ef8f6b"), color("#8fd4d6"), color("#d6e4e7")];
    fishData = Array.from({ length: fishCount }, (_, index) => {
      const data = {
        angle: fishRandom() * Math.PI * 2,
        radius: 7 + fishRandom() * 27,
        y: 3.2 + fishRandom() * 4.1,
        speed: 0.1 + fishRandom() * 0.14,
        size: 0.65 + fishRandom() * 0.85,
        phase: fishRandom() * Math.PI * 2,
      };
      if (fishMesh) setInstanceColor(fishMesh, index, (fishPalette[index % fishPalette.length] ?? fishPalette[0]!).clone());
      return data;
    });
    if (fishMesh.instanceColor) fishMesh.instanceColor.needsUpdate = true;
  }

  // Atmospheric particles (mist, snow, or underwater motes).
  let mistPoints: Points | null = null;
  let mistData: { x: number; y: number; z: number; speed: number; phase: number }[] = [];
  const mistConfig =
    sceneType === "cloud-forest"
      ? { count: 65, size: 7, opacity: 0.08, color: "#ffffff", spread: 56, yMin: 6, yMax: 28 }
      : sceneType === "rainforest"
        ? { count: 60, size: 10, opacity: 0.05, color: "#ffffff", spread: 54, yMin: 8, yMax: 26 }
        : sceneType === "wetland" || sceneType === "mangrove"
          ? { count: 65, size: 10, opacity: 0.06, color: "#fff6e4", spread: 50, yMin: 4, yMax: 22 }
          : sceneType === "reef"
            ? { count: 90, size: 0.5, opacity: 0.35, color: "#e8f7ff", spread: 42, yMin: 1, yMax: 8 }
            : isPolar
              ? { count: 280, size: 0.55, opacity: 0.75, color: "#ffffff", spread: 58, yMin: 0, yMax: 42 }
              : null;
  if (mistConfig) {
    const particleTexture = makeCanvasTexture(
      64,
      64,
      (ctx) => {
        ctx.clearRect(0, 0, 64, 64);
        if (sceneType === "reef" || isPolar) {
          ctx.fillStyle = "rgba(255,255,255,0.95)";
          ctx.beginPath();
          ctx.arc(32, 32, 12, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const gradient = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
          gradient.addColorStop(0, "rgba(255,255,255,0.9)");
          gradient.addColorStop(0.5, "rgba(255,255,255,0.35)");
          gradient.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, 64, 64);
        }
      },
    );
    const random = mulberry32(seed + 1301);
    const positions = new Float32Array(mistConfig.count * 3);
    mistData = Array.from({ length: mistConfig.count }, (_, index) => {
      const data = {
        x: (random() - 0.5) * mistConfig.spread,
        y: mistConfig.yMin + random() * (mistConfig.yMax - mistConfig.yMin),
        z: (random() - 0.5) * mistConfig.spread,
        speed: 0.35 + random() * (isPolar ? 1.5 : 0.5),
        phase: random() * Math.PI * 2,
      };
      positions[index * 3] = data.x;
      positions[index * 3 + 1] = data.y;
      positions[index * 3 + 2] = data.z;
      return data;
    });
    const geometry = keep(new THREE.BufferGeometry());
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = keep(
      new THREE.PointsMaterial({
        map: particleTexture,
        color: mistConfig.color,
        size: mistConfig.size,
        transparent: true,
        opacity: mistConfig.opacity,
        depthWrite: false,
        sizeAttenuation: true,
        blending: THREE.NormalBlending,
      }),
    );
    mistPoints = new THREE.Points(geometry, material);
    mistPoints.frustumCulled = false;
    scene.add(mistPoints);
  }

  // Camera and controls per scene.
  camera.position.copy(cameraPosition);
  controls.target.copy(cameraTarget);
  controls.update();
  const initialPosition = cameraPosition.clone();
  const initialTarget = cameraTarget.clone();

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  controls.autoRotate = !prefersReducedMotion;
  setAutoRotate(!prefersReducedMotion);

  const resetView = () => {
    camera.position.copy(initialPosition);
    controls.target.copy(initialTarget);
    controls.update();
    needsRender = true;
  };
  apiRef.current = {
    setAutoRotate: (value: boolean) => {
      controls.autoRotate = value;
      needsRender = true;
    },
    resetView,
  };

  const rotateCamera = (deltaTheta: number, deltaPhi: number) => {
    const offset = camera.position.clone().sub(controls.target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    spherical.theta += deltaTheta;
    spherical.phi = THREE.MathUtils.clamp(
      spherical.phi + deltaPhi,
      controls.minPolarAngle + 0.02,
      controls.maxPolarAngle - 0.02,
    );
    offset.setFromSpherical(spherical);
    camera.position.copy(controls.target).add(offset);
    camera.lookAt(controls.target);
    controls.update();
    needsRender = true;
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      rotateCamera(-0.14, 0);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      rotateCamera(0.14, 0);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      rotateCamera(0, -0.1);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      rotateCamera(0, 0.1);
    } else if (event.key === "Home") {
      event.preventDefault();
      resetView();
    }
  };
  container.addEventListener("keydown", onKeyDown);

  const resize = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    needsRender = true;
  };
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  let visible = true;
  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    },
    { rootMargin: "120px" },
  );
  intersectionObserver.observe(container);

  let lastFrameTime = 0;
  const fishDummy = new THREE.Object3D();
  renderer.setAnimationLoop((frameTime: number) => {
    const now = typeof frameTime === "number" ? frameTime : performance.now();
    const delta = lastFrameTime > 0 ? Math.min((now - lastFrameTime) / 1000, 0.05) : 0;
    lastFrameTime = now;
    if (document.hidden || !visible) return;
    const elapsed = now / 1000;
    let dynamic = false;

    if (waterMesh && sceneType === "reef" && waterGeometry) {
      dynamic = true;
      const positions = waterGeometry.attributes.position!;
      for (let index = 0; index < positions.count; index += 1) {
        const x = positions.getX(index);
        const z = positions.getZ(index);
        positions.setY(
          index,
          Math.sin(x * 0.12 + elapsed * 1.15) * 0.16 + Math.sin(z * 0.15 + elapsed * 0.85) * 0.12,
        );
      }
      positions.needsUpdate = true;
      waterMesh.position.y = waterLevel + Math.sin(elapsed * 0.55) * 0.05;
    }

    if (mistPoints && mistData.length > 0) {
      dynamic = true;
      const positions = mistPoints.geometry.attributes.position!;
      for (let index = 0; index < mistData.length; index += 1) {
        const particle = mistData[index]!;
        if (isPolar) {
          particle.y -= particle.speed * delta;
          particle.x += Math.sin(elapsed * 0.4 + particle.phase) * delta * 0.35;
          if (particle.y < 0) {
            particle.y = 38 + (index % 7) * 0.7;
            particle.x = ((index * 37) % 58) - 29;
          }
        } else {
          particle.x += particle.speed * delta * 0.65;
          if (particle.x > 29) particle.x = -29;
          particle.y += Math.sin(elapsed * 0.25 + particle.phase) * delta * 0.12;
        }
        positions.setXYZ(index, particle.x, particle.y, particle.z);
      }
      positions.needsUpdate = true;
    }

    if (fishMesh && fishData.length > 0) {
      dynamic = true;
      for (let index = 0; index < fishData.length; index += 1) {
        const fish = fishData[index]!;
        fish.angle += fish.speed * delta;
        const x = Math.cos(fish.angle) * fish.radius;
        const z = Math.sin(fish.angle) * fish.radius;
        const y = fish.y + Math.sin(elapsed * 1.2 + fish.phase) * 0.35;
        fishDummy.position.set(x, y, z);
        fishDummy.rotation.set(0, -fish.angle, 0);
        fishDummy.scale.setScalar(fish.size);
        fishDummy.updateMatrix();
        fishMesh.setMatrixAt(index, fishDummy.matrix);
      }
      fishMesh.instanceMatrix.needsUpdate = true;
    }

    controls.update();
    if (controls.autoRotate || dynamic) needsRender = true;
    if (needsRender) {
      renderer.render(scene, camera);
      needsRender = false;
    }
  });

  // Resolve the loading overlay after the first rendered frame.
  requestAnimationFrame(() => {
    if (!renderer.getContext().isContextLost()) setStatus("ready");
  });

  return () => {
    container.removeEventListener("keydown", onKeyDown);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    renderer.setAnimationLoop(null);
    controls.dispose();
    scene.background = null;
    scene.environment = null;
    for (const item of disposables) {
      try {
        item.dispose();
      } catch {
        // A partially constructed scene may already have disposed a shared resource.
      }
    }
    renderer.dispose();
    if (renderer.domElement.parentElement === container) container.removeChild(renderer.domElement);
  };
}

function makePropsKey(props: Region3DProps): string {
  return [
    props.slug,
    props.scene,
    props.variant ?? "",
    props.palette.skyTop,
    props.palette.skyBottom,
    props.palette.terrain,
    props.palette.terrainDark,
    props.palette.strata,
    props.palette.accent,
    props.palette.water ?? "",
  ].join("|");
}

export function Region3DScene(props: Region3DProps) {
  const { slug, name, scene, variant, biome, palette, latitude, longitude } = props;
  const mountRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<SceneApi | null>(null);
  const [activate, setActivate] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [autoRotate, setAutoRotate] = useState(false);
  const propsKey = makePropsKey(props);

  useEffect(() => {
    const element = mountRef.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      setActivate(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActivate(true);
          observer.disconnect();
        }
      },
      { rootMargin: "260px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!activate) return;
    const container = containerRef.current;
    if (!container) return;
    let disposed = false;
    let cleanup: (() => void) | null = null;
    let cancelled = false;
    setStatus("loading");
    setAutoRotate(false);

    const start = async () => {
      try {
        const [THREE, controlsModule] = await Promise.all([
          import("three"),
          import("three/examples/jsm/controls/OrbitControls.js"),
        ]);
        const textureKey = textureKeyForScene(scene);
        const loader = new THREE.TextureLoader();
        const map = await loader.loadAsync(`/world/3d/textures/${textureKey}_diff.jpg`);
        const normalMap = await loader.loadAsync(`/world/3d/textures/${textureKey}_normal.jpg`);
        const rockNormalMap =
          textureKey === "rock"
            ? normalMap
            : await loader.loadAsync("/world/3d/textures/rock_normal.jpg");
        if (disposed || cancelled) {
          map.dispose();
          normalMap.dispose();
          if (rockNormalMap !== normalMap) rockNormalMap.dispose();
          return;
        }
        cleanup = buildRegionScene(
          THREE,
          controlsModule.OrbitControls,
          container,
          { slug, name, biome, scene, variant, palette, latitude, longitude },
          apiRef,
          setStatus,
          setAutoRotate,
          { map, normalMap, rockNormalMap },
        );
      } catch (error) {
        if (disposed || cancelled) return;
        console.error("Unable to build 3D landscape", error instanceof Error ? error.message : error);
        setStatus("failed");
      }
    };
    void start();

    return () => {
      disposed = true;
      cancelled = true;
      cleanup?.();
      cleanup = null;
      apiRef.current = null;
    };
    // The props key captures every field that changes the generated scene.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propsKey, activate]);

  const toggleAutoRotate = () => {
    setAutoRotate((current) => {
      const next = !current;
      apiRef.current?.setAutoRotate(next);
      return next;
    });
  };

  return (
    <div ref={mountRef} className="space-y-3">
      <div className="relative overflow-hidden rounded-xl border border-line bg-deep shadow-[var(--shadow-soft)]">
        <div
          ref={containerRef}
          role="group"
          tabIndex={0}
          data-testid="region-3d-stage"
          aria-label={`Interactive 3D landscape model of ${name}. Drag to orbit, scroll to zoom, or use the arrow keys to rotate and Home to reset the view.`}
          className="relative aspect-[16/10] w-full cursor-grab outline-none active:cursor-grabbing sm:aspect-[16/9] lg:aspect-[2.15/1]"
        >
          {status === "loading" ? (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-deep text-white/75">
              <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white/80" aria-hidden="true" />
              <span className="font-mono text-[0.625rem] uppercase tracking-[0.14em]">Building 3D landscape</span>
            </div>
          ) : null}
          {status === "failed" ? (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-deep px-6 text-center text-sm leading-relaxed text-white/80">
              3D preview could not start in this browser. The licensed landscape photograph above shows this region.
            </div>
          ) : null}

          {status !== "failed" ? (
            <>
              <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-2 p-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-white backdrop-blur-sm">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#b7e08a]" />
                  3D ecosystem model
                </span>
                <div className="pointer-events-auto flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={toggleAutoRotate}
                    aria-pressed={autoRotate}
                    className="rounded-full border border-white/25 bg-black/45 px-2.5 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.08em] text-white backdrop-blur-sm transition-colors hover:bg-black/65"
                  >
                    {autoRotate ? "Pause orbit" : "Auto orbit"}
                  </button>
                  <button
                    type="button"
                    onClick={() => apiRef.current?.resetView()}
                    className="rounded-full border border-white/25 bg-black/45 px-2.5 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.08em] text-white backdrop-blur-sm transition-colors hover:bg-black/65"
                  >
                    Reset view
                  </button>
                </div>
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-end justify-between gap-2 bg-gradient-to-t from-black/55 to-transparent p-4 pt-10 text-[0.6875rem] leading-relaxed text-white/80">
                <span>Drag to orbit · scroll or pinch to zoom · arrow keys rotate</span>
                <span className="hidden font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-white/60 sm:inline">
                  {biome.replace(/-/g, " ")} · terrain &amp; ecosystem reconstruction
                </span>
              </div>
            </>
          ) : null}
        </div>
      </div>
      <p className="text-xs leading-relaxed text-muted">
        A generative 3D reconstruction of this region&apos;s terrain and ecosystem, built from its biome, climate
        profile and landscape character, with CC0 surface textures from Poly Haven. Use it to compare canopy height,
        dune relief, ice or reef structure — it is an ecological model, not a survey-grade map of one exact coordinate.
      </p>
    </div>
  );
}
