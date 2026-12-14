let x = 0;
let y = 0;
let resolution = 30;

let s;

function setup() {
  createCanvas(600, 600);
  s = width / resolution;

  background(0);
}

function draw() {

  noFill();
  stroke(255);
  strokeWeight(2);

  if (random() > 0.5) {
    // "/"
    line(x, y + s, x + s, y);
  } else {
    // "\"
    line(x, y, x + s, y + s);
  }

  x += s;
  if (x >= width) {
    x = 0;
    y += s;
    if (y >= height) {
      noLoop();
    }
  }


}