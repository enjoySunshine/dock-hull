var CANNON = require('../src/Cannon.js');
var World = CANNON.World;
var Body = CANNON.Body;
var Vec3 = CANNON.Vec3;
var Sphere = CANNON.Sphere;
var Box = CANNON.Box;
var ConvexPolyhedron = CANNON.ConvexPolyhedron;

function n(x) {
  var v = Math.abs(x) < 1e-9 ? 0 : x;
  return v.toFixed(3);
}

function report(a, b) {
  var world = new World({ gravity: new Vec3(0, 0, 0) });
  world.addBody(a);
  world.addBody(b);
  var res = [];
  world.narrowphase.getContacts([a], [b], world, res, [], [], []);
  if (!res.length) {
    return '0';
  }
  var rows = res.map(function (e) {
    var pi = e.bi.position.vadd(e.ri);
    var pj = e.bj.position.vadd(e.rj);
    return [-pj.vsub(pi).dot(e.ni), e.ni.x, e.ni.y, e.ni.z];
  });
  var key = rows[0].map(n).join(' ');
  var same = rows.every(function (r) { return r.map(n).join(' ') === key; });
  if (!same) {
    return 'MIX ' + rows.map(function (r) { return r.map(n).join(' '); }).join(' | ');
  }
  return rows.length + ' ' + key;
}

function ballBox(radius, center) {
  var box = new Body({ mass: 0 });
  box.addShape(new Box(new Vec3(1, 1, 1)));
  var ball = new Body({ mass: 1, position: new Vec3(center[0], center[1], center[2]) });
  ball.addShape(new Sphere(radius));
  return report(ball, box);
}

function shell(x) {
  var verts = [
    new Vec3(1, 1, 1),
    new Vec3(1, -1, -1),
    new Vec3(-1, 1, -1),
    new Vec3(-1, -1, 1)
  ];
  var faces = [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]];
  var body = new Body({ mass: 1, position: new Vec3(x, 0, 0) });
  body.addShape(new ConvexPolyhedron(verts, faces));
  return body;
}

function crate(x) {
  var verts = [
    new Vec3(-0.5, -0.5, -0.5), new Vec3(0.5, -0.5, -0.5),
    new Vec3(0.5, 0.5, -0.5), new Vec3(-0.5, 0.5, -0.5),
    new Vec3(-0.5, -0.5, 0.5), new Vec3(0.5, -0.5, 0.5),
    new Vec3(0.5, 0.5, 0.5), new Vec3(-0.5, 0.5, 0.5)
  ];
  var faces = [[4, 5, 6, 7], [0, 3, 2, 1], [3, 7, 6, 2], [0, 1, 5, 4], [0, 4, 7, 3], [1, 2, 6, 5]];
  var body = new Body({ mass: 1, position: new Vec3(x, 0, 0) });
  body.addShape(new ConvexPolyhedron(verts, faces));
  return body;
}

var lines = [
  'face ' + ballBox(1.5, [2, 0, 0]),
  'edge ' + ballBox(1.5, [2, 2, 0]),
  'heel ' + ballBox(2, [-2, -2, -2]),
  'far ' + ballBox(3.5, [1.2, 1.2, 1.2]),
  'gap ' + ballBox(0.5, [3, 0, 0]),
  'shell-near ' + report(shell(0), shell(1)),
  'shell-mid ' + report(shell(0), shell(1.5)),
  'shell-touch ' + report(shell(0), shell(2)),
  'shell-apart ' + report(shell(0), shell(2.5)),
  'crate ' + report(crate(0), crate(0.8)),
  'crate-apart ' + report(crate(0), crate(2))
];
console.log(lines.join('\n'));
