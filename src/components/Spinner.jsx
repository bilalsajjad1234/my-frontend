import React from 'react';
import spinner from "../spin.svg";

const Spinner = () => {
  return (
    <div>
       <div className="bg-transparent fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 z-50">
      <img className="h-24 bg-transparent" src={spinner} alt="Loading spinner" />
    </div>
    </div>
   
  );
};

export default Spinner;
