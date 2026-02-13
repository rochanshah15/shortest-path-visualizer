class Node:
    def __init__(self, id, x=0, y=0):
        self.id = id
        self.x = x
        self.y = y
    
    def __repr__(self):
        return f"Node({self.id})"

class Edge:
    def __init__(self, from_node, to_node, weight=1):
        self.from_node = from_node
        self.to_node = to_node
        self.weight = weight
    
    def __repr__(self):
        return f"Edge({self.from_node} -> {self.to_node}, weight={self.weight})"

class Graph:
    def __init__(self):
        self.nodes = {}
        self.edges = []
        self.adjacency_list = {}
    
    def add_node(self, id, x=0, y=0):
        if id not in self.nodes:
            self.nodes[id] = Node(id, x, y)
            self.adjacency_list[id] = []
    
    def add_edge(self, from_id, to_id, weight=1):
        if from_id in self.nodes and to_id in self.nodes:
            edge = Edge(from_id, to_id, weight)
            self.edges.append(edge)
            self.adjacency_list[from_id].append({'node': to_id, 'weight': weight})
    
    def get_neighbors(self, node_id):
        return self.adjacency_list.get(node_id, [])
    
    def get_node(self, node_id):
        return self.nodes.get(node_id)
    
    def get_all_nodes(self):
        return list(self.nodes.keys())
    
    def get_all_edges(self):
        return self.edges
