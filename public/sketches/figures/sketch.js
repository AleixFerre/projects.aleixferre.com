// Trying to recreate this
// https://twitter.com/InfinityLoopGIF/status/1282596426560819201

let figures;

function setup() {
  createCanvas(400, 400);
  figures = [];

  for (let i = 3; i < 10; i++) {
    figures.push(new Figure(i, i * 20));
  }

}

function draw() {
  background(220);

  translate(width / 2, height / 2);
  for (let figure of figures) {
    figure.show();
  }

}