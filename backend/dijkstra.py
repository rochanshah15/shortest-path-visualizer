import heapq

def dijkstra(graph, start, end):
    """
    Dijkstra's algorithm for finding shortest path in weighted graphs with non-negative weights
    """
    distances = {node: float('inf') for node in graph.get_all_nodes()}
    distances[start] = 0
    parent = {start: None}
    visited = set()
    visited_order = []
    priority_queue = [(0, start)]
    
    while priority_queue:
        current_distance, current = heapq.heappop(priority_queue)
        
        if current in visited:
            continue
        
        visited.add(current)
        visited_order.append(current)
        
        if current == end:
            break
        
        for neighbor in graph.get_neighbors(current):
            neighbor_id = neighbor['node']
            weight = neighbor['weight']
            distance = current_distance + weight
            
            if distance < distances[neighbor_id]:
                distances[neighbor_id] = distance
                parent[neighbor_id] = current
                heapq.heappush(priority_queue, (distance, neighbor_id))
    
    # Reconstruct path
    path = []
    if end in parent:
        current = end
        while current is not None:
            path.append(current)
            current = parent[current]
        path.reverse()
    
    return {
        'path': path,
        'visited_order': visited_order,
        'distance': distances[end] if distances[end] != float('inf') else None,
        'algorithm': 'Dijkstra'
    }
