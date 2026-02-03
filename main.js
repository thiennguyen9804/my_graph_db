Dagoba.G = {}; // the prototype

Dagoba.graph = function(V, E) { // the factory
  var graph = Object.create(Dagoba.G);
  graph.edges = []; // fresh copies so they're not shared
  graph.vertices = [];
  graph.vertexIndex = {}; // a lookup optimization
  graph.autoId = 1; // an auto-incrementing ID counter
  if(Array.isArray(V)) graph.addVertices(V); // arrays only, because you wouldn't call this with singular V and E
  if(Array.isArray(E)) graph.addEdges(E);
  return graph;
};

Dagoba.G.addVertex = function(vertex) { // accept a vertex like object
  if(!vertex._id) {
    vertex._id = this.autoId++;
  } else if(this.findVertexById(vertex._id))
    return Dagoba.error('A vertex with that ID already exists');

  this.vertices.push(vertex);
  this.vertex[vertex._id] = vertex; // a fancy index thing
  vertex._out = [];
  vertex._in = []; // placeholders for edge pointers
  return vertex._id;
};

Dagoba.G.addEdge = function(edge) {
  edge._in /* this is a vertex object */ = this.findVertexById(edge._in // this is a number);
  edge._out = this.findVertexById(edge._out);
  if(!(edge._in && edge._out)) {
    return Dagoba.error("That edge's " + (edge._in ? 'out' : 'in') + " vertex wasn't found")
  }

  edge._out._out.push(edge);
  edge._in._in.push(edge); // the second _in is a list

  this.edges.push(edge);
}

Dagoba.error = function(msg) {
  console.log(msg);
  return false;
};


Dagoba.G.addVertices = function(vs) {
  vs.forEach(this.addVertex.bind(this));
};

Dagoba.G.addEdges = function(es) {
  es.forEach(this.addEdge.bind(this));
};

Dagoba.Q = {};

Dagoba.query = function(graph) {
  var query = Object.create(Dagobe.Q);
  query.graph = graph; // the graph itself
  query.state = []; // state for each step
  query.program = []; // list for steps to take
  query.gremlins = []; // gremlins for each step
  return query;
};

Dagoba.Q.add = function(pipetype, args) { // add a new step to the query
  var step = [pipetype, args];
  this.program.push(step);
  return this;
};

Dagoba.G.v = function() { // query initializer: g.v() -> query
  var query = Dagoba.query(this);
  query.add('vertex', [].slice.call(arguments));
  return query;
};

Dagoba.Pipetypes = {};

Dagoba.addPipetype = function(name, fun) { // adds a chainable method
  Dagoba.Pipetypes[name] = fun;
  Dagoba.Q[name] = function() {
    return this.add(name, [].slice.call(arguments));
  };

};

Dagoba.getPipetype = function(name) { // a pipetype is a function
  var pipetype = Dagoba.Pipetypes[name];
  if(!pipetype) {
    Dagoba.error('Unrecognized pipetype: ' + name);
  }

  return pipetype || Dagoba.fauxPipetype;
};


Dagoba.fauxPipetype = function(_, _, maybe_gremlin) {
  return maybe_gremlin || 'pull';
};
