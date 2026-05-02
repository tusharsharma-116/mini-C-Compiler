import React, { useEffect } from 'react';
import { ReactFlow, MiniMap, Controls, Background, useNodesState, useEdgesState, Panel } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from 'dagre';

const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

const nodeWidth = 150;
const nodeHeight = 50;

const getLayoutedElements = (nodes, edges, direction = 'TB') => {
  dagreGraph.setGraph({ rankdir: direction, nodesep: 50, ranksep: 80 });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const newNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    const newNode = {
      ...node,
      targetPosition: 'top',
      sourcePosition: 'bottom',
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
    return newNode;
  });

  return { nodes: newNodes, edges };
};

const DagVisualizer = ({ ast }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    if (!ast) return;

    const initialNodes = [];
    const initialEdges = [];
    let idCounter = 0;
    
    // Map to keep track of leaf nodes so we can merge them into a DAG
    const leafMap = new Map();

    const buildDag = (node, parentId = null) => {
      if (!node) return;
      
      let currentId = null;
      let isReused = false;

      // In our JSON output, type 7 is IDENTIFIER, type 8 is NUMBER.
      // We can also merge base types like 'int' and 'float'.
      const isLeafOrType = node.type === '7' || node.type === '8' || ['int', 'float'].includes(node.name);

      if (isLeafOrType) {
        if (leafMap.has(node.name)) {
          currentId = leafMap.get(node.name);
          isReused = true;
        } else {
          currentId = `dag_leaf_${idCounter++}`;
          leafMap.set(node.name, currentId);
        }
      } else {
        currentId = `dag_node_${idCounter++}`;
      }
      
      if (!isReused) {
        initialNodes.push({
          id: currentId,
          data: { 
            label: (
              <div style={{ fontWeight: 'bold', fontFamily: 'JetBrains Mono', color: isLeafOrType ? '#34d399' : 'var(--accent-primary)' }}>
                {node.name}
              </div>
            )
          },
          style: {
            backgroundColor: 'var(--bg-secondary)',
            border: `1px solid ${isLeafOrType ? '#10b981' : 'var(--accent-hover)'}`,
            borderRadius: '8px',
            color: 'var(--text-primary)',
            padding: '10px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
          }
        });
      }

      if (parentId) {
        initialEdges.push({
          id: `e_${parentId}-${currentId}`,
          source: parentId,
          target: currentId,
          animated: true,
          style: { stroke: 'var(--text-secondary)' }
        });
      }

      if (node.children && node.children.length > 0) {
        node.children.forEach(child => buildDag(child, currentId));
      }
    };

    buildDag(ast);

    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      initialNodes,
      initialEdges
    );

    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
  }, [ast, setNodes, setEdges]);

  if (!ast) {
    return (
      <div className="empty-state">
        <div>DAG is empty.</div>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        minZoom={0.2}
        maxZoom={2}
        attributionPosition="bottom-right"
      >
        <MiniMap 
          nodeColor="var(--accent-primary)" 
          maskColor="rgba(15, 17, 26, 0.7)" 
          style={{ backgroundColor: 'var(--bg-secondary)' }}
        />
        <Controls style={{ backgroundColor: 'var(--bg-tertiary)', fill: 'var(--text-primary)' }} />
        <Background color="var(--border-color)" gap={16} size={1} />
        
        <Panel position="top-right" style={{ backgroundColor: 'var(--bg-tertiary)', padding: '0.5rem', borderRadius: '6px', fontSize: '0.8rem', border: '1px solid var(--border-color)' }}>
          Optimized DAG View (Merged Identifiers/Values)
        </Panel>
      </ReactFlow>
    </div>
  );
};

export default DagVisualizer;
