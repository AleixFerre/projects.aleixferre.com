const h = 800;
const ar = 3 / 2;

const lines = [];
let angle = 145;
let verticalThreshold = 200;
let movementVector;
let returnVector;
const velocity = 10;
let firstPosition;

function setup() {
  createCanvas(h * ar, h);

  angle = radians(angle);
  verticalThreshold *= sin(angle);
  movementVector = createVector(cos(angle) * velocity, sin(angle) * velocity);
  const iDontKnowHowToCalculateThisHonestly = -1600;
  returnVector = createVector(
    cos(angle) * iDontKnowHowToCalculateThisHonestly,
    sin(angle) * iDontKnowHowToCalculateThisHonestly
  );

  for (let i = 0; i < 30; i++) {
    let randomPos;
    if (i == 0) {
      firstPosition = createVector(
        random(-width / 2, width * 1.5),
        random(-height / 2, height * 1.5)
      );
      randomPos = firstPosition.copy();
    } else {
      randomPos = createVector(
        random(-width / 2, width * 1.5),
        random(-height / 2, height * 1.5)
      );
    }
        
    lines.push({
      position: randomPos,
      length: random(30, 200),
      col: {
        r: random(0, 255),
        g: random(0, 255),
        b: random(0, 255),
        a: random(10, 255),
      },
      weight: random(1, 5),
    });
  }
}

function draw() {
  background(9, 15, 23);
  
  let canDraw = false;
  
  for (let i in lines) {
    if (i == 0 && lines[i].position.dist(firstPosition) < 1) {
      console.log("here it comes");
      canDraw = true;
    }
    
    updateLine(lines[i]);
    drawLine(lines[i]);
  }
  
  if (canDraw) {
    saveGif('gif', 2.671);
  }
}

function updateLine(l) {
  l.position.add(movementVector);
  if (l.position.y > height) {
    l.position.add(returnVector);
  }
}

function drawLine(l) {
  const finalPos = l.position.copy();
  finalPos.x += cos(angle) * l.length;
  finalPos.y += sin(angle) * l.length;
  stroke(fromCol(l.col));
  strokeWeight(l.weight);
  line(l.position.x, l.position.y, finalPos.x, finalPos.y);
}

function fromCol(col) {
  return color(col.r, col.g, col.b, col.a);
}

function keyPressed() {
  if (key === 's') {
    saveGif('backgroundLoop', 5);
  }
}
