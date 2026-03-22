
import React, { useRef, useEffect, useState } from 'react';
import NumberNode from './NumberNode';

const GameBoard = ({ gridData, selectedIds, foundIds, onNodeClick }) => {
  const containerRef = useRef(null);
  const [nodePositions, setNodePositions] = useState({});

  // Effect to calculate positions of nodes for drawing lines
  useEffect(() => {
    // Small delay to ensure render
    const timer = setTimeout(() => {
      if (containerRef.current) {
        const nodes = containerRef.current.querySelectorAll('.number-node');
        const newPositions = {};
        
        nodes.forEach((node, index) => {
          // gridData[index] might not match DOM order if we aren't careful, 
          // but we map gridData map order, so index should match.
          // Better to use data-id attribute if possible, but let's assume index match for now.
          const rect = node.getBoundingClientRect();
          const containerRect = containerRef.current.getBoundingClientRect();
          
          newPositions[gridData[index].id] = {
            x: rect.left - containerRect.left + rect.width / 2,
            y: rect.top - containerRect.top + rect.height / 2
          };
        });
        setNodePositions(newPositions);
      }
    }, 100);
    
    return () => clearTimeout(timer);
  }, [gridData, selectedIds, foundIds]); // Recalculate on updates just in case, though mostly gridData change matters

  // Render Lines
  // We want to draw lines between consecutive selected items to form the "Web"
  // And maybe lines between found items if we want them to stay connected.
  
  // Combine found and selected for visualization? 
  // The prompt shows "Connect all multiples", implying a path. 
  // Let's just draw lines for the currently Selected sequence + the last Found if we want to chain them.
  // Actually, let's just draw lines between tokens in the `selectedIds` list in order.
  
  const renderLines = () => {
    // Logic: Connect visual lines between *Found* numbers that are *Adjacent* in the sorted sequence.
    // Example: Pattern is 3, 6, 9, 12. 
    // If user found 3 and 9 (but not 6), should we connect them? 
    // The prompt says "As each correct multiple is tapped, a glowing line automatically draws itself from the previous multiple to the new one".
    // Interpretation: 
    // 1. If I find 3 then 6, line 3-6 draws.   
    // 2. If I find 6 then 3, line 3-6 draws.
    // 3. If I find 3 then 9 (missed 6), maybe no line until 6 is found? Or line jumps?
    // "Connect-the-Dots" usually implies sequential. 
    // Let's draw lines strictly between [CorrectValue[i]] and [CorrectValue[i+1]] IF BOTH ARE FOUND.
    
    // We need to know the 'correct' sequence. We can infer it from 'foundIds' values if we have access to the full correct list, 
    // or just sort the found values.
    
    // Let's assume we want to show the web forming. Sorting the found values matches "3 -> 6" even if 6 was clicked first.
    // However, if we miss a step (have 3 and 9), connecting them might look wrong if 6 is in the middle on the grid.
    // But for a "Web" metaphor, maybe it's fine.
    // Let's stick to: Connect every 'Found' node to the next 'Found' node in numerical order.
    
    // To do this, we need the VALUES of the found nodes to sort them.
    // gridData has values.
    
    const foundNodes = foundIds.map(id => gridData[id]).sort((a,b) => a.value - b.value);
    
    const lines = [];
    for (let i = 0; i < foundNodes.length - 1; i++) {
        const startNode = foundNodes[i];
        const endNode = foundNodes[i+1];
        
        // Only connect if they are "next" to each other in the correct sequence? 
        // Or just connect whatever we have found?
        // Prompt: "reveals a skip-count pattern". 
        // If I have 3 and 9, and I connect them, the visual "skip" is 6, which is incorrect.
        // So we probably should ONLY connect if they are actual neighbors in the `correctValues` array.
        // But that might leave the web fragmented.
        // Let's just connect sorted found nodes. It shows the "current known path".
        
        const startPos = nodePositions[startNode.id];
        const endPos = nodePositions[endNode.id];

        if (startPos && endPos) {
            lines.push(
                <line 
                    key={`line-${startNode.id}-${endNode.id}`}
                    x1={startPos.x} 
                    y1={startPos.y} 
                    x2={endPos.x} 
                    y2={endPos.y} 
                    className="web-line"
                    strokeDasharray="1000"
                    strokeDashoffset="1000"
                    style={{animation: 'dash 1s linear forwards'}}
                />
            );
        }
    }
    return lines;
  };

  return (
    <div className="grid-wrapper">
        <svg className="web-overlay">
            {renderLines()}
        </svg>

        <div className="grid-container" ref={containerRef}>
            {gridData.map((data) => (
                <NumberNode 
                    key={data.id} 
                    data={data}
                    isSelected={selectedIds.includes(data.id)}
                    isFound={foundIds.includes(data.id)}
                    onClick={onNodeClick}
                />
            ))}
        </div>
    </div>
  );
};

export default GameBoard;
