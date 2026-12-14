let resolution = 30;
let s;

function setup() {
  createCanvas(600, 600);
  s = width / resolution;
}

function draw() {
  background(0);
  
  noFill();
  stroke(255);
  strokeWeight(2);

  for (let x = 0; x < width; x+=s) {
    for (let y = 0; y < height; y+=s) {
      if (random() > 0.5) {
        // "/"
        line(x, y + s, x + s, y);
      } else {
        // "\"
        line(x, y, x + s, y + s);
      }
    }
  }
  
  noLoop();
}