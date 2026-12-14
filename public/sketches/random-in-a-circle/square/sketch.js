let points = [];
let n = 10000;

// COM L'START DE UNITY
function setup() {
  for(let i = 0; i < n; i++) {
    points.push(random(0, 400));
    points.push(random(0, 400));
  }
  createCanvas(400, 400);
}

// COM L'UPDATE DE UNITY
function draw() {
  background(255);
  noFill();
  circle(width/2, height/2, 400);
  
  strokeWeight(5);
  for(let i = 0; i < n; i += 2) {
    // let angle = points[i+1];
    // // Coordenades polars
    // let x = points[i] * cos(angle) + width/2;
    // let y = points[i] * sin(angle) + height/2;
    point(points[i], points[i+1]);
  }
  
}