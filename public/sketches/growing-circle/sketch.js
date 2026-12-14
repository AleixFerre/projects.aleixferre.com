let radius = 150;

let n = 3;

function setup() {
  createCanvas(400, 400);
}

function draw() {
  background(0);
  
  // At least a triangle: with mouseX at 0 or below (the pointer left of the
  // canvas) the loop below would never end.
  n = max(3, mouseX / 10);
  
  translate(width/2, height/2);
  strokeWeight(1);
  stroke(255);
  fill(0);
  
  beginShape();
  for (let i = 0; i < TWO_PI; i+=TWO_PI/n) {
    vertex(cos(i) * radius, sin(i) * radius);
  }
  endShape(CLOSE);
  
}