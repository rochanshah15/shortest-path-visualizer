def dfs(graph, start, end):
    """
    Depth-First Search algorithm for finding a path in graphs
    """
    stack = [start]
    visited = set()
    parent = {start: None}
    visited_order = []
    
    while stack:
        current = stack.pop()
        
        if current in visited:
            continue
        
        visited.add(current)
        visited_order.append(current)
        
        if current == end:
            break
        
        for neighbor in graph.get_neighbors(current):
            neighbor_id = neighbor['node']
            if neighbor_id not in visited:
                if neighbor_id not in parent:
                    parent[neighbor_id] = current
                stack.append(neighbor_id)
    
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
        'algorithm': 'DFS'
    }
