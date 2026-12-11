// ELEMENTS: Connect to the HTML container and UI controls
const container = document.getElementById("sceneContainer");
const statusText = document.getElementById("statusText");
const retryBtn = document.getElementById("retryBtn");

// THREE.JS CORE SETUP: Scene, Camera, and Renderer
const scene = new THREE.Scene();

// Use explicit fallback dimensions in case the iframe was hidden at startup
const width = container.clientWidth > 0 ? container.clientWidth : 536;
const height = container.clientHeight > 0 ? container.clientHeight : 400;

const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
camera.position.set(0, 0, 14);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(width, height);
renderer.setPixelRatio(window.devicePixelRatio);
container.appendChild(renderer.domElement);

// Automatically resize the 3D canvas when the window or iframe becomes visible
window.addEventListener("resize", () => {
  const newW = container.clientWidth || 536;
  const newH = container.clientHeight || 400;
  camera.aspect = newW / newH;
  camera.updateProjectionMatrix();
  renderer.setSize(newW, newH);
});

// LIGHTING: Bright ambient light + warm directional light
const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
dirLight.position.set(5, 8, 12);
scene.add(dirLight);

// CANNON 3D PHYSICS WORLD SETUP
const world = new CANNON.World();
world.gravity.set(0, -14, 0); // Downward gravity

// Bounce material so the block rebounds crisply off the closer side walls
const bounceMat = new CANNON.Material("bounceMaterial");
const wallContact = new CANNON.ContactMaterial(bounceMat, bounceMat, {
  friction: 0.08,
  restitution: 0.85 // Strong, clean rebound off the side walls
});
world.addContactMaterial(wallContact);

// 3D ARENA DIMENSIONS (Walls moved closer so swings reach them easily)
const leftWallX = -3.8;
const rightWallX = 3.8;
const anchorPos = new THREE.Vector3(0, 4.4, 0);
const ropeLength = 4.2;

// 1. CREATE 3D BOUNCE WALLS (Visual Mesh + Cannon Physics Body)
const wallGeo = new THREE.BoxGeometry(0.5, 10.5, 1.8);
const wallMat = new THREE.MeshStandardMaterial({
  color: 0x64748b,
  metalness: 0.2,
  roughness: 0.35
});

const leftWall = new THREE.Mesh(wallGeo, wallMat);
leftWall.position.set(leftWallX - 0.25, 0, 0);
scene.add(leftWall);

const leftWallBody = new CANNON.Body({ mass: 0, material: bounceMat });
leftWallBody.addShape(new CANNON.Box(new CANNON.Vec3(0.25, 5.25, 0.9)));
leftWallBody.position.set(leftWallX - 0.25, 0, 0);
world.addBody(leftWallBody);

const rightWall = new THREE.Mesh(wallGeo, wallMat);
rightWall.position.set(rightWallX + 0.25, 0, 0);
scene.add(rightWall);

const rightWallBody = new CANNON.Body({ mass: 0, material: bounceMat });
rightWallBody.addShape(new CANNON.Box(new CANNON.Vec3(0.25, 5.25, 0.9)));
rightWallBody.position.set(rightWallX + 0.25, 0, 0);
world.addBody(rightWallBody);

// 2. CREATE WIDER STAGNANT 3D PLATFORM (Visual + Physics)
const platformWidth = 2.4;
const platformHeight = 0.35;
const platformY = -4.2;

const platformGeo = new THREE.BoxGeometry(platformWidth, platformHeight, 1.8);
const platformMat = new THREE.MeshStandardMaterial({
  color: 0x22c55e,
  emissive: 0x15803d,
  emissiveIntensity: 0.35
});
const platformMesh = new THREE.Mesh(platformGeo, platformMat);
platformMesh.position.set(0, platformY, 0);
scene.add(platformMesh);

const platformMatPhys = new CANNON.Material("platformMaterial");
const platformContact = new CANNON.ContactMaterial(bounceMat, platformMatPhys, {
  friction: 0.95,   // High friction so the block stops cleanly when it lands
  restitution: 0.02 // Almost zero bounce on the green platform
});
world.addContactMaterial(platformContact);

const platformBody = new CANNON.Body({ mass: 0, material: platformMatPhys });
platformBody.addShape(new CANNON.Box(new CANNON.Vec3(platformWidth / 2, platformHeight / 2, 0.9)));
platformBody.position.set(0, platformY, 0);
world.addBody(platformBody);

// 3. CREATE CEILING ANCHOR & 3D ROPE
const anchorGeo = new THREE.SphereGeometry(0.22, 16, 16);
const anchorMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8 });
const anchorMesh = new THREE.Mesh(anchorGeo, anchorMat);
anchorMesh.position.copy(anchorPos);
scene.add(anchorMesh);

const ropeGeo = new THREE.CylinderGeometry(0.06, 0.06, ropeLength, 12);
const ropeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b });
const ropeMesh = new THREE.Mesh(ropeGeo, ropeMat);
scene.add(ropeMesh);

// 4. CREATE 3D FOCUS CUBE (Visual + Dynamic Cannon Physics Body)
const blockSize = 0.95;
const blockGeo = new THREE.BoxGeometry(blockSize, blockSize, blockSize);
const blockMat = new THREE.MeshStandardMaterial({
  color: 0x38bdf8,
  metalness: 0.2,
  roughness: 0.25
});
const blockMesh = new THREE.Mesh(blockGeo, blockMat);
scene.add(blockMesh);

const blockBody = new CANNON.Body({
  mass: 2,
  material: bounceMat,
  linearDamping: 0.05,
  angularDamping: 0.2
});
blockBody.addShape(new CANNON.Box(new CANNON.Vec3(blockSize / 2, blockSize / 2, blockSize / 2)));
world.addBody(blockBody);

// GAME STATE: Tracks swing angle, rope cut status, dragging, and landing check
let blockState = {
  angle: 0.75,
  angleSpeed: 0.032,
  ropeCut: false,
  isDragging: false,
  completed: false,
  settledFrames: 0
};

// FUNCTION: Resets the cube back onto the swinging rope
function resetBlock() {
  blockState.angle = 0.75;
  blockState.angleSpeed = 0.032;
  blockState.ropeCut = false;
  blockState.completed = false;
  blockState.settledFrames = 0;
  ropeMesh.visible = true;

  // Reset physics velocities
  blockBody.velocity.set(0, 0, 0);
  blockBody.angularVelocity.set(0, 0, 0);
  blockBody.quaternion.set(0, 0, 0, 1);

  statusText.textContent = "Swinging and Ready to Cut";
}

// FUNCTION: Cuts the rope and launches the block toward a side wall for a bank shot
function cutRope() {
  if (blockState.ropeCut) return;

  blockState.ropeCut = true;
  ropeMesh.visible = false;
  statusText.textContent = "Rope Cut! Bank it off the wall!";

  // Tuned release speed so cutting mid-swing sends the block cleanly into the side wall
  const tangentialSpeed = blockState.angleSpeed * ropeLength * 36;
  const vx = Math.cos(blockState.angle) * tangentialSpeed;
  const vy = Math.abs(Math.sin(blockState.angle)) * 1.5;

  blockBody.velocity.set(vx, vy, 0);
}

// HELPER: Checks if the mouse pointer passed near the swinging rope line
function checkRopeSlice(clientX, clientY) {
  if (blockState.ropeCut) return;

  const rect = renderer.domElement.getBoundingClientRect();
  // Convert mouse coordinates to normalized device coordinates (-1 to +1)
  const mouse = new THREE.Vector2(
    ((clientX - rect.left) / rect.width) * 2 - 1,
    -((clientY - rect.top) / rect.height) * 2 + 1
  );

  // Project 3D anchor and block positions onto 2D screen coordinates
  const p1 = anchorPos.clone().project(camera);
  const p2 = blockMesh.position.clone().project(camera);

  // Calculate distance from mouse point to the rope segment (p1 -> p2)
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const lengthSq = dx * dx + dy * dy;
  let t = ((mouse.x - p1.x) * dx + (mouse.y - p1.y) * dy) / lengthSq;
  t = Math.max(0, Math.min(1, t));

  const closestX = p1.x + t * dx;
  const closestY = p1.y + t * dy;
  const dist = Math.hypot(mouse.x - closestX, mouse.y - closestY);

  // If mouse swipes within threshold of the rope, cut it!
  if (dist < 0.08) {
    cutRope();
  }
}

// MOUSE & TOUCH EVENTS: Drag across the rope to cut
renderer.domElement.addEventListener("pointerdown", (e) => {
  blockState.isDragging = true;
  checkRopeSlice(e.clientX, e.clientY);
});

renderer.domElement.addEventListener("pointermove", (e) => {
  if (blockState.isDragging) {
    checkRopeSlice(e.clientX, e.clientY);
  }
});

window.addEventListener("pointerup", () => {
  blockState.isDragging = false;
});

// FUNCTION: Updates swinging motion or steps the Cannon 3D physics simulation
function updatePhysics() {
  if (!blockState.ropeCut) {
    // Pendulum swing before cutting
    blockState.angle += blockState.angleSpeed;
    if (blockState.angle > 0.85 || blockState.angle < -0.85) {
      blockState.angleSpeed *= -1;
    }

    const bx = anchorPos.x + Math.sin(blockState.angle) * ropeLength;
    const by = anchorPos.y - Math.cos(blockState.angle) * ropeLength;

    blockMesh.position.set(bx, by, 0);
    blockMesh.rotation.set(0, Math.sin(blockState.angle) * 0.35, blockState.angle);

    // Sync Cannon body position while swinging
    blockBody.position.set(bx, by, 0);
    blockBody.quaternion.setFromEuler(0, 0, blockState.angle);

    // Align 3D rope cylinder
    ropeMesh.position.set((anchorPos.x + bx) / 2, (anchorPos.y + by) / 2, 0);
    ropeMesh.rotation.z = blockState.angle;
  } else {
    // Step Cannon 3D physics world (60fps)
    world.step(1 / 60);
    blockBody.position.z = 0;

    // Copy Cannon physics coordinates & rotation onto Three.js cube
    blockMesh.position.copy(blockBody.position);
    blockMesh.quaternion.copy(blockBody.quaternion);

    // Check if the block landed on the platform or fell past it
    if (!blockState.completed) {
      const x = blockBody.position.x;
      const y = blockBody.position.y;
      const speed = blockBody.velocity.length();

      const onPlatformX = Math.abs(x) <= platformWidth / 2 + 0.25;
      const onPlatformY = y >= platformY + 0.3 && y <= platformY + 1.0;

      // Block is resting on top of the green platform
      if (onPlatformX && onPlatformY && speed < 0.35) {
        blockState.settledFrames++;

        // Confirm steady landing after 25 frames (~0.4 seconds)
        if (blockState.settledFrames >= 25) {
          blockState.completed = true;
          statusText.textContent = "Landed Safely! +1 Resilience!";

          // Tell the main parent page (index.html) that Day 1 is complete
          window.parent.postMessage({ type: "DAY_1_COMPLETE" }, "*");
        }
      } else {
        blockState.settledFrames = 0;
      }

      // Check if the block fell below the platform
      if (y < -6.2) {
        statusText.textContent = "Missed! Click Reset Block to try again";
      }
    }
  }
}

// FUNCTION: Main 3D render loop
function animate() {
  updatePhysics();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

// EVENT: Reset button restarts the swing
retryBtn.addEventListener("click", resetBlock);

// Start 3D scene
resetBlock();
animate();