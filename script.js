import * as THREE from "three";

const canvas = document.getElementById("digitalTwin");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdfe7ee);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(8, 7, 9);
camera.lookAt(0, 0, 0);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0x8aa0b8, 2.2);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 2.4);
dirLight.position.set(5, 8, 5);
dirLight.castShadow = true;
scene.add(dirLight);

const materials = {
  floor: new THREE.MeshStandardMaterial({ color: 0xcbd5df, roughness: 0.8 }),
  conveyor: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }),
  stationA: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.55 }),
  stationB: new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.55 }),
  stationC: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 }),
  robot: new THREE.MeshStandardMaterial({ color: 0xe5e7eb, metalness: 0.35, roughness: 0.3 }),
  joint: new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35 }),
  part: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45 })
};

function makeBox(width, height, depth, material, position) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(position.x, position.y, position.z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

const floor = makeBox(12, 0.15, 8, materials.floor, { x: 0, y: -0.08, z: 0 });
floor.receiveShadow = true;

makeBox(9.6, 0.28, 0.7, materials.conveyor, { x: 0, y: 0.2, z: 0 });
makeBox(1.4, 0.9, 1.4, materials.stationA, { x: -3.8, y: 0.55, z: -1.5 });
makeBox(1.4, 0.9, 1.4, materials.stationB, { x: 0, y: 0.55, z: -1.5 });
makeBox(1.4, 0.9, 1.4, materials.stationC, { x: 3.8, y: 0.55, z: -1.5 });

const stationPositions = [
  new THREE.Vector3(-3.8, 0.62, -0.08),
  new THREE.Vector3(0, 0.62, -0.08),
  new THREE.Vector3(3.8, 0.62, -0.08)
];

const part = makeBox(0.55, 0.35, 0.45, materials.part, { x: -4.8, y: 0.62, z: 0 });

const robotBase = new THREE.Group();
robotBase.position.set(0, 0.2, 2.15);
scene.add(robotBase);

const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.45, 32), materials.joint);
base.castShadow = true;
robotBase.add(base);

const shoulder = new THREE.Group();
shoulder.position.y = 0.35;
robotBase.add(shoulder);

const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.2, 0.38), materials.robot);
upperArm.position.y = 1.05;
upperArm.castShadow = true;
shoulder.add(upperArm);

const elbow = new THREE.Group();
elbow.position.y = 2.2;
shoulder.add(elbow);

const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.8, 0.3), materials.robot);
forearm.position.y = 0.85;
forearm.castShadow = true;
elbow.add(forearm);

const gripper = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.25), materials.joint);
gripper.position.y = 1.75;
elbow.add(gripper);

const pathLineMaterial = new THREE.LineBasicMaterial({ color: 0x1d4ed8 });
const pathPoints = stationPositions.map((point) => new THREE.Vector3(point.x, 0.78, point.z));
const pathLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pathPoints), pathLineMaterial);
scene.add(pathLine);

const controls = {
  stationA: document.getElementById("stationA"),
  stationB: document.getElementById("stationB"),
  stationC: document.getElementById("stationC"),
  transferTime: document.getElementById("transferTime")
};

let running = true;
let elapsed = 0;

document.getElementById("toggleSimulation").addEventListener("click", (event) => {
  running = !running;
  event.currentTarget.textContent = running ? "Pause" : "Run";
});

function getCycleData() {
  const stationTimes = [
    Number(controls.stationA.value),
    Number(controls.stationB.value),
    Number(controls.stationC.value)
  ];
  const transfer = Number(controls.transferTime.value);
  const bottleneckTime = Math.max(...stationTimes);
  const bottleneckIndex = stationTimes.indexOf(bottleneckTime);
  const idealCycle = Math.min(...stationTimes);
  const throughput = Math.floor(3600 / (bottleneckTime + transfer));
  const availability = 0.92;
  const performance = idealCycle / bottleneckTime;
  const quality = 0.985;
  const oee = availability * performance * quality;
  const directPath = 7.6;
  const currentPath = 7.6 + transfer * 0.22;
  const pathSaving = (1 - directPath / currentPath) * 100;

  return {
    stationTimes,
    transfer,
    bottleneckIndex,
    bottleneckTime,
    throughput,
    oee,
    pathSaving
  };
}

function updateMetrics() {
  const data = getCycleData();
  const stationNames = ["Station A", "Station B", "Station C"];

  for (const [key, input] of Object.entries(controls)) {
    document.getElementById(`${key}Value`).textContent = `${input.value} sec`;
  }

  document.getElementById("oeeMetric").textContent = `${(data.oee * 100).toFixed(1)}%`;
  document.getElementById("bottleneckMetric").textContent = stationNames[data.bottleneckIndex];
  document.getElementById("throughputMetric").textContent = `${data.throughput}/hr`;
  document.getElementById("pathMetric").textContent = `${data.pathSaving.toFixed(1)}%`;

  const bars = document.getElementById("stationBars");
  bars.innerHTML = "";
  data.stationTimes.forEach((time, index) => {
    const load = time / data.bottleneckTime;
    const row = document.createElement("div");
    row.className = "bar-row";
    const severity = load > 0.95 ? "danger" : load > 0.75 ? "warning" : "";
    row.innerHTML = `
      <div class="bar-label"><span>${stationNames[index]}</span><span>${time} sec</span></div>
      <div class="bar-track"><div class="bar-fill ${severity}" style="width:${Math.round(load * 100)}%"></div></div>
    `;
    bars.appendChild(row);
  });

  document.getElementById("findingText").textContent =
    `${stationNames[data.bottleneckIndex]} limits the line at ${data.bottleneckTime} seconds. ` +
    `Reducing that operation or robot transfer time would raise throughput above ${data.throughput} units per hour.`;
}

Object.values(controls).forEach((input) => input.addEventListener("input", updateMetrics));
updateMetrics();

function resize() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

window.addEventListener("resize", resize);
resize();

function animate(time) {
  requestAnimationFrame(animate);

  if (running) {
    elapsed = time * 0.001;
  }

  const data = getCycleData();
  const phase = (elapsed % ((data.bottleneckTime + data.transfer) / 2)) / ((data.bottleneckTime + data.transfer) / 2);
  const stationPhase = phase * (stationPositions.length - 1);
  const index = Math.min(Math.floor(stationPhase), stationPositions.length - 2);
  const localT = stationPhase - index;
  part.position.lerpVectors(stationPositions[index], stationPositions[index + 1], localT);

  robotBase.rotation.y = Math.sin(elapsed * 0.9) * 0.55;
  shoulder.rotation.z = Math.sin(elapsed * 1.1) * 0.45 - 0.2;
  elbow.rotation.z = Math.cos(elapsed * 1.25) * 0.55 + 0.2;
  gripper.rotation.y = Math.sin(elapsed * 2) * 0.25;

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
