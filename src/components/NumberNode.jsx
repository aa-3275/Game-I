
import React from 'react';

const NumberNode = ({ data, isSelected, isFound, onClick }) => {
  let className = 'number-node';
  
  if (isFound) {
    className += ' correct-confirmed'; // Pulse green if already found and confirmed
  } else if (isSelected) {
    className += ' selected'; // Currently selected/active
  }

  return (
    <div 
      className={className}
      onClick={() => onClick(data)}
    >
      {data.value}
    </div>
  );
};

export default NumberNode;
