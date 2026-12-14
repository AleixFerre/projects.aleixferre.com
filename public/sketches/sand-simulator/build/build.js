class Material {
    constructor(color, type = MaterialType.Solid, density = 1) {
        this.color = color;
        this.density = density;
        this.type = type;
    }
}
var Materials;
(function (Materials) {
    Materials[Materials["Sand"] = 0] = "Sand";
    Materials[Materials["Water"] = 1] = "Water";
    Materials[Materials["Wall"] = 2] = "Wall";
})(Materials || (Materials = {}));
var MaterialType;
(function (MaterialType) {
    MaterialType[MaterialType["Solid"] = 0] = "Solid";
    MaterialType[MaterialType["Liquid"] = 1] = "Liquid";
    MaterialType[MaterialType["Static"] = 2] = "Static";
})(MaterialType || (MaterialType = {}));
const MaterialRef = {
    [Materials.Sand]: new Material('orange', MaterialType.Solid, 10),
    [Materials.Water]: new Material('teal', MaterialType.Liquid, 1),
    [Materials.Wall]: new Material('gray', MaterialType.Static, 100),
};
const MaterialNames = {
    [Materials.Sand]: 'Sand',
    [Materials.Water]: 'Water',
    [Materials.Wall]: 'Wall',
};
function getParticleFromMaterial(x, y, mat, dir = 0) {
    const MaterialParticleRef = {
        [Materials.Sand]: new Sand(x, y, dir),
        [Materials.Water]: new Water(x, y, dir),
        [Materials.Wall]: new Wall(x, y, dir)
    };
    return MaterialParticleRef[mat];
}
function getMaterial(material) {
    return MaterialRef[material];
}
function getMaterialColor(material) {
    return color(getMaterial(material).color);
}
let DYNAMIC_PARTICLES = [];
let ACTIVATED_PARTICLES = [];
const STATIC_PARTICLES = [];
const PARTICLES_AMOUNT = 50;
const DELAY = 10;
let currentMaterial;
let delay = 0;
const RESOLUTION = 10;
const CANVAS_SIZE = 60;
const MARGIN = 1;
let img;
let backgroundColor;
let font;
function preload() {
    font = loadFont('assets/Inconsolata-Medium.ttf');
}
function setup() {
    console.log("🚀 - Setup initialized - P5 is running");
    createCanvas(CANVAS_SIZE * RESOLUTION, CANVAS_SIZE * RESOLUTION, WEBGL);
    currentMaterial = Materials.Sand;
    textFont(font);
    textSize(32);
    frameRate(120);
    backgroundColor = color('black');
    img = createImage(width, height);
    initParticles();
}
function draw() {
    if (!mouseIsPressed
        && DYNAMIC_PARTICLES.length === 0
        && ACTIVATED_PARTICLES.length === 0)
        return;
    translate(-width / 2, -height / 2);
    updateParticles();
    drawParticles();
    fill('white');
    textAlign(LEFT, TOP);
    text(floor(frameRate()), 5, 5);
    textAlign(RIGHT, TOP);
    text(MaterialNames[currentMaterial], width - 5, 5);
    if (delay < DELAY)
        delay++;
}
function keyPressed() {
    if (keyCode === 49) {
        currentMaterial = Materials.Sand;
    }
    else if (keyCode === 50) {
        currentMaterial = Materials.Water;
    }
    else if (keyCode === 51) {
        currentMaterial = Materials.Wall;
    }
    else if (keyCode === 52) {
        currentMaterial = null;
    }
}
function updateParticles() {
    const newDynamicParticles = [];
    let newActivatedParticles = [];
    const particleToSpawn = mouseIsPressed && currentMaterial !== null ? getParticleFromMaterial(mouseX, mouseY, currentMaterial) : null;
    if (particleToSpawn) {
        newDynamicParticles.push(particleToSpawn);
    }
    else if (delay >= DELAY) {
        if (mouseIsPressed) {
            delay = 0;
            const pta = removeParticle(floor(mouseX / RESOLUTION), floor(mouseY / RESOLUTION));
            if (pta.length > 0)
                ACTIVATED_PARTICLES = ACTIVATED_PARTICLES.concat(pta);
        }
    }
    for (const particle of DYNAMIC_PARTICLES) {
        const shouldBeStatic = particle.update();
        if (shouldBeStatic) {
            if (STATIC_PARTICLES[particle.x][particle.y] != null) {
                newDynamicParticles.push(getParticleFromMaterial(particle.x * RESOLUTION, particle.y * RESOLUTION, STATIC_PARTICLES[particle.x][particle.y]));
            }
            STATIC_PARTICLES[particle.x][particle.y] = particle.getMaterial();
        }
        else {
            newDynamicParticles.push(particle);
        }
    }
    for (const particle of ACTIVATED_PARTICLES) {
        if (Math.random() < 0.3) {
            newActivatedParticles.push(particle);
            break;
        }
        const pos_x = particle.x;
        const pos_y = particle.y;
        let shouldBeStatic = particle.update();
        if (shouldBeStatic) {
            if (STATIC_PARTICLES[particle.x][particle.y] != null) {
                newDynamicParticles.push(getParticleFromMaterial(particle.x * RESOLUTION, particle.y * RESOLUTION, STATIC_PARTICLES[particle.x][particle.y]));
            }
            STATIC_PARTICLES[particle.x][particle.y] = particle.getMaterial();
        }
        else {
            newActivatedParticles = newActivatedParticles.concat(activateParticleFull(pos_x, pos_y));
            newDynamicParticles.push(particle);
        }
    }
    ACTIVATED_PARTICLES = newActivatedParticles;
    DYNAMIC_PARTICLES = newDynamicParticles;
}
function activateParticleFull(x, y) {
    const rand = Math.random() < 0.5 ? -1 : 1;
    const posivilitis = [[0, -1], [1, -1], [-1, -1], [1, 0], [-1, 0]];
    const partArr = [];
    for (let i = 0; i < posivilitis.length; i++) {
        const pos = [x + posivilitis[i][0] * rand, y + posivilitis[i][1]];
        let pta = activateParticle(pos[0], pos[1], -posivilitis[i][0] * rand);
        if (pta !== null) {
            partArr.push(pta);
            return partArr;
        }
    }
    return partArr;
}
function activateParticleTopRand(x, y) {
    const posivilitis = [[1, -1], [0, -1], [-1, -1]];
    const rand = floor(Math.random() * posivilitis.length);
    for (let i = 0; i < posivilitis.length; i++) {
        const pos = [x + posivilitis[(i + rand) % posivilitis.length][0], y + posivilitis[(i + rand) % posivilitis.length][1]];
        const pta = activateParticle(pos[0], pos[1]);
        if (pta !== null)
            return pta;
    }
    return null;
}
function activateParticle(x, y, dir = 0) {
    const material = STATIC_PARTICLES[x][y];
    if (material != null && getMaterial(material).type != MaterialType.Static) {
        STATIC_PARTICLES[x][y] = null;
        return getParticleFromMaterial(x * RESOLUTION, y * RESOLUTION, material, dir);
    }
    return null;
}
function removeParticle(x, y) {
    if (STATIC_PARTICLES[x][y] !== null) {
        STATIC_PARTICLES[x][y] = null;
        return activateParticleFull(x, y);
    }
    return [];
}
function drawParticles() {
    drawStaticParticles();
    for (const particle of DYNAMIC_PARTICLES) {
        particle.draw(img);
    }
    for (const particle of ACTIVATED_PARTICLES) {
        particle.draw(img, 1);
    }
    img.updatePixels();
    image(img, 0, 0);
}
function drawStaticParticles() {
    for (let i = 0; i < img.width / RESOLUTION; i++) {
        for (let j = 0; j < img.height / RESOLUTION; j++) {
            if (STATIC_PARTICLES[i][j] === null) {
                drawPixel(i * RESOLUTION, j * RESOLUTION, backgroundColor, img);
            }
            else {
                const c = lerpColor(getMaterialColor(STATIC_PARTICLES[i][j]), color('black'), 0.1);
                drawPixel(i * RESOLUTION, j * RESOLUTION, c, img);
            }
        }
    }
}
function initParticles() {
    for (let i = PARTICLES_AMOUNT; i > 0; i--) {
        DYNAMIC_PARTICLES.push(new Sand(floor(width / 2), (i) * RESOLUTION));
        DYNAMIC_PARTICLES.push(new Sand(floor(width / 2 + RESOLUTION), (i) * RESOLUTION));
        DYNAMIC_PARTICLES.push(new Sand(floor(width / 2 - RESOLUTION), (i) * RESOLUTION));
    }
    for (let i = 0; i < width / RESOLUTION; i++) {
        STATIC_PARTICLES.push(new Array(height / RESOLUTION).fill(null));
    }
    for (let i = 0; i < width / RESOLUTION; i++) {
        STATIC_PARTICLES[i][0] = Materials.Wall;
        STATIC_PARTICLES[i][height / RESOLUTION - 1] = Materials.Wall;
    }
    for (let i = 0; i < height / RESOLUTION; i++) {
        STATIC_PARTICLES[0][i] = Materials.Wall;
        STATIC_PARTICLES[width / RESOLUTION - 1][i] = Materials.Wall;
    }
}
function drawPixel(x, y, color, img) {
    for (let i = 0; i < RESOLUTION - MARGIN; i++) {
        for (let j = 0; j < RESOLUTION - MARGIN; j++) {
            img.set(x + i, y + j, color);
        }
    }
}
class Particle {
    constructor(x, y, dir = 0) {
        this.x = floor(x / RESOLUTION);
        this.y = floor(y / RESOLUTION);
        if (dir == 0) {
            this.direction_x = Math.random() < 0.5;
        }
        else if (dir > 0) {
            this.direction_x = true;
        }
        else {
            this.direction_x = false;
        }
    }
    update() {
        if (this.y + 1 >= height / RESOLUTION)
            return true;
        return false;
    }
    draw(img, n = 0) {
        if (n == 0)
            drawPixel(this.x * RESOLUTION, this.y * RESOLUTION, getMaterialColor(this.getMaterial()), img);
        if (n == 1)
            drawPixel(this.x * RESOLUTION, this.y * RESOLUTION, color('red'), img);
    }
}
class Sand extends Particle {
    getMaterial() {
        return Sand.material;
    }
    constructor(x, y, dir = 0) {
        super(x, y, dir);
    }
    update() {
        if (super.update()) {
            return true;
        }
        let empty = Sand.isEmpty(STATIC_PARTICLES[this.x][this.y]);
        if (!empty) {
            this.y--;
            return false;
        }
        const dir = (this.direction_x) ? 1 : -1;
        for (let i = 0; i < Sand.check.length; i++) {
            let empty = Sand.isEmpty(STATIC_PARTICLES[this.x + dir * Sand.check[i][0]][this.y + Sand.check[i][1]]);
            if (empty) {
                this.x += dir * Sand.check[i][0];
                this.y += Sand.check[i][1];
                return false;
            }
        }
        return true;
    }
    static isEmpty(material) {
        if (material === null)
            return true;
        if (MaterialRef[material].type === MaterialType.Liquid
            && MaterialRef[material].density <= MaterialRef[Materials.Sand].density)
            return true;
        return false;
    }
}
Sand.material = Materials.Sand;
Sand.check = [
    [0, 1],
    [1, 1],
    [-1, 1]
];
class Wall extends Particle {
    getMaterial() {
        return Wall.material;
    }
    constructor(x, y, dir = 0) {
        super(x, y, dir);
    }
    update() {
        return true;
    }
}
Wall.material = Materials.Wall;
class Water extends Particle {
    getMaterial() {
        return Water.material;
    }
    constructor(x, y, dir = 0) {
        super(x, y, dir);
    }
    update() {
        if (super.update()) {
            return true;
        }
        let empty = Water.isEmpty(STATIC_PARTICLES[this.x][this.y]);
        if (!empty) {
            this.y--;
            this.direction_x != this.direction_x;
            return false;
        }
        const dir = (this.direction_x) ? 1 : -1;
        const rand = Math.random();
        for (let i = 0; i < Water.check.length; i++) {
            let empty = Water.isEmpty(STATIC_PARTICLES[this.x + dir * Water.check[i][0]][this.y + Water.check[i][1]]);
            if (empty) {
                this.x += dir * Water.check[i][0];
                this.y += Water.check[i][1];
                this.direction_x = Water.check[i][2] == 1 ? !this.direction_x : this.direction_x;
                return false;
            }
            else if (Water.check[i][3] != 0 && rand < Water.check[i][3]) {
                return true;
            }
        }
        return true;
    }
    static isEmpty(material) {
        if (material === null)
            return true;
        return false;
    }
}
Water.material = Materials.Water;
Water.check = [
    [0, 1, 0, 0],
    [1, 1, 0, 0],
    [-1, 1, 1, 0],
    [1, 0, 0, 0.7],
    [-1, 0, 1, 1],
];
//# sourceMappingURL=build.js.map