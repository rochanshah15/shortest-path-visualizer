from flask import Flask, request, jsonify
from flask_cors import CORS
from graph import Graph
from bfs import bfs
from dfs import dfs
from dijkstra import dijkstra
from bellman_ford import bellman_ford

app = Flask(__name__)
CORS(app)

@app.route('/api/shortest-path', methods=['POST'])
def find_shortest_path():
    data = request.json
    algorithm = data.get('algorithm')
    nodes = data.get('nodes')
    edges = data.get('edges')
    start = data.get('start')
    end = data.get('end')
    
    graph = Graph()
    
    # Add nodes
    for node in nodes:
        graph.add_node(node['id'], node.get('x', 0), node.get('y', 0))
    
    # Add edges
    for edge in edges:
        graph.add_edge(edge['from'], edge['to'], edge.get('weight', 1))
    
    # Run the selected algorithm
    if algorithm == 'bfs':
        result = bfs(graph, start, end)
    elif algorithm == 'dfs':
        result = dfs(graph, start, end)
    elif algorithm == 'dijkstra':
        result = dijkstra(graph, start, end)
    elif algorithm == 'bellman_ford':
        result = bellman_ford(graph, start, end)
    else:
        return jsonify({'error': 'Invalid algorithm'}), 400
    
    return jsonify(result)

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok'})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
