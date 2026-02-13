def bellman_ford(graph, start, end):
    """
    Bellman-Ford algorithm for finding shortest path in weighted graphs (supports negative weights)
    """
    distances = {node: float('inf') for node in graph.get_all_nodes()}
    distances[start] = 0
    parent = {start: None}
    visited_order = []
    
    nodes = graph.get_all_nodes()
    edges = graph.get_all_edges()
    
    # Relax edges |V| - 1 times
    for _ in range(len(nodes) - 1):
        for edge in edges:
            if distances[edge.from_node] != float('inf'):
                new_distance = distances[edge.from_node] + edge.weight
                if new_distance < distances[edge.to_node]:
                    distances[edge.to_node] = new_distance
                    parent[edge.to_node] = edge.from_node
                    if edge.to_node not in visited_order:
                        visited_order.append(edge.to_node)
    
    # Check for negative-weight cycles
    has_negative_cycle = False
    for edge in edges:
        if distances[edge.from_node] != float('inf'):
            if distances[edge.from_node] + edge.weight < distances[edge.to_node]:
                has_negative_cycle = True
                break
    
    # Reconstruct path
    path = []
    if end in parent and not has_negative_cycle:
        current = end
        while current is not None:
            path.append(current)
            current = parent[current]
        path.reverse()
    
    return {
        'path': path,
        'visited_order': visited_order,
        'distance': distances[end] if distances[end] != float('inf') else None,
        'has_negative_cycle': has_negative_cycle,
        'algorithm': 'Bellman-Ford'
    }
