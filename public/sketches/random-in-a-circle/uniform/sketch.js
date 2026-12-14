let points = [];
let n = 10000;
let s = 400;
let center;

// COM L'START DE UNITY
function setup() {
  center = s/2;
  for(let i = 0; i < n; i++) {
    points.push(center * sqrt(random()));
    points.push(random(0, TWO_PI));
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
    // Coordenades polars
    let x = points[i] * cos(points[i+1]) + center;
    let y = points[i] * sin(points[i+1]) + center;
    point(x, y);
  }
  
}