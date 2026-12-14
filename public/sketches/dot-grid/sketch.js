const size = 25;
const padding = 5;
const resolution = 600;
let count;

function setup() {
  createCanvas(resolution, resolution);
  count = resolution/(size+padding);
}

function draw() {
  background(0);
  noStroke();
  
  for(let i = 0; i < count; i++) {
    for(let j = 0; j < count; j++) {
      circle(i * size + size/2 + padding * i,
             j * size + size/2 + padding * j,
             size);
    }
  }
  noLoop();
}