let i = 0;
let start = 100;
let finish = 700;

function _lerp(a, b, t) {
  return a + b * t;
}

function setup() {
  createCanvas(800, 400);
  background(20);
}

function draw() {
  stroke(255);
  strokeWeight(10);
  point(lerp(start, finish, i), 200);

  i += 0.01;

  if (i > 1) {
    i = 0;
    background(20);
  }
}
