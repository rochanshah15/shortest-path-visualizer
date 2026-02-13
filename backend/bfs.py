from collections import deque

def bfs(graph, start, end):
    """
    Breadth-First Search algorithm for finding shortest path in unweighted graphs
    """
    queue = deque([start])
    visited = {start}
    parent = {start: None}
    visited_order = []
    
    while queue:
        current = queue.popleft()
        visited_order.append(current)
        
        if current == end:
            break
        
        for neighbor in graph.get_neighbors(current):
            neighbor_id = neighbor['node']
            if neighbor_id not in visited:
                visited.add(neighbor_id)
                parent[neighbor_id] = current
                queue.append(neighbor_id)
    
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
        'distance': len(path) - 1 if path else float('inf'),
        'algorithm': 'BFS'
    }
