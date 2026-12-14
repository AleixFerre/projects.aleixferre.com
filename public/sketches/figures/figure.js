function Figure(edges, radius) {

  this.n = edges;
  this.r = radius;

  this.show = function() {
    stroke(255);
    strokeWeight(5);
    noFill();
    for (i = 0; i < this.n; i++) {
      let v = this.calculateCoords(i);
      point(v.x, v.y);

      let v2 = this.calculateCoords(i + 1);
      line(v.x, v.y, v2.x, v2.y);

      // circle(0, 0, this.r);
    }
  }

  this.calculateCoords = function(i) {
    let x = this.r * cos(2 * PI * i / this.n);
    let y = this.r * sin(2 * PI * i / this.n);
    return createVector(x, y);
  }

}