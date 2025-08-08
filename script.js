const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const ambient = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambient);
const directional = new THREE.DirectionalLight(0xffffff, 0.8);
directional.position.set(0, 5, 5);
scene.add(directional);

const water = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 100),
  new THREE.MeshPhongMaterial({ color: 0x1e90ff })
);
water.rotation.x = -Math.PI / 2;
scene.add(water);

const boat = new THREE.Mesh(
  new THREE.BoxGeometry(1, 0.5, 2),
  new THREE.MeshPhongMaterial({ color: 0xff0000 })
);
boat.position.y = 0.25;
scene.add(boat);

camera.position.set(0, 2, 5);
camera.lookAt(0, 0, 0);

const obstacles = [];
const types = ['fish', 'ship', 'wave'];
let lives = 3;
const livesSpan = document.getElementById('lives');
const gameOverDiv = document.getElementById('gameOver');

function spawnObstacle() {
  const type = types[Math.floor(Math.random() * types.length)];
  let obstacle;
  if (type === 'fish') {
    obstacle = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), new THREE.MeshPhongMaterial({ color: 0x00ff00 }));
    obstacle.position.y = 0.3;
  } else if (type === 'ship') {
    obstacle = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 4), new THREE.MeshPhongMaterial({ color: 0x888888 }));
    obstacle.position.y = 0.5;
  } else {
    obstacle = new THREE.Mesh(new THREE.BoxGeometry(3, 0.5, 1), new THREE.MeshPhongMaterial({ color: 0x1e90ff }));
    obstacle.position.y = 0.25;
    obstacle.userData.wave = true;
    obstacle.userData.offset = Math.random() * Math.PI * 2;
  }
  obstacle.position.x = (Math.random() - 0.5) * 20;
  obstacle.position.z = -50;
  scene.add(obstacle);
  obstacles.push(obstacle);
}

function handleCollisions() {
  const boatBox = new THREE.Box3().setFromObject(boat);
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obs = obstacles[i];
    const obsBox = new THREE.Box3().setFromObject(obs);
    if (boatBox.intersectsBox(obsBox)) {
      lives--;
      livesSpan.textContent = lives;
      scene.remove(obs);
      obstacles.splice(i, 1);
      if (lives <= 0) {
        gameOverDiv.style.display = 'block';
        return;
      }
    }
  }
}

function animate() {
  requestAnimationFrame(animate);
  if (lives <= 0) return;
  obstacles.forEach((obs, i) => {
    obs.position.z += 0.5;
    if (obs.userData.wave) {
      obs.position.y = 0.25 + Math.sin(Date.now() / 300 + obs.userData.offset) * 0.5;
    }
    if (obs.position.z > 5) {
      scene.remove(obs);
      obstacles.splice(i, 1);
    }
  });
  handleCollisions();
  renderer.render(scene, camera);
}

setInterval(spawnObstacle, 1500);
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const speed = 0.5;
document.addEventListener('keydown', (e) => {
  if (lives <= 0) return;
  if (e.key === 'ArrowLeft') boat.position.x -= speed;
  if (e.key === 'ArrowRight') boat.position.x += speed;
});
