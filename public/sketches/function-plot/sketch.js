let scale = 10;


// y = -k / (x - a): a hyperbola whose vertical asymptote x = a follows the
// mouse, so with the mouse in the middle the curve is centred on the axes.
function formula(x,y) {
  const a = (mouseX - width/2) / scale;
  return (-y)/(x - a);
}

function setup() {
  createCanvas(700, 400);
}

function draw() {
  background(220);
  strokeWeight(0.5);
  line(width/2, 0, width/2, height);
  line(0, height/2, width, height/2);
  translate(width/2, height/2);
  
  stroke(0);
  strokeWeight(5);
  
  // beginShape();
  for(let i=-100; i<100; i+=0.1) {
    point(i*scale, formula(i, 10)*scale);
  }
  // endShape();
  
}