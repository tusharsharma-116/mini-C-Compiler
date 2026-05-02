import React, { useState } from 'react';
import TokenTable from './TokenTable';
import ParseTree from './ParseTree';
import DagVisualizer from './DagVisualizer';
import SymbolTable from './SymbolTable';
import TacList from './TacList';
import { FaPlay, FaStepForward, FaList, FaProjectDiagram, FaTable, FaCode, FaNetworkWired } from 'react-icons/fa';

const CompilerVisualizer = ({ data }) => {
  const [currentPhase, setCurrentPhase] = useState(0);

  const phases = [
    { id: 'tokens', label: 'Lexical Tokens', icon: <FaList /> },
    { id: 'ast', label: 'Parse Tree', icon: <FaProjectDiagram /> },
    { id: 'dag', label: 'DAG', icon: <FaNetworkWired /> },
    { id: 'symbols', label: 'Symbol Table', icon: <FaTable /> },
    { id: 'tac', label: 'Intermediate Code (TAC)', icon: <FaCode /> }
  ];

  if (!data) {
    return (
      <div className="empty-state">
        <FaPlay />
        <div style={{ marginTop: '1rem', fontSize: '1.2rem' }}>Click Compile to begin visualization</div>
      </div>
    );
  }

  const handleNextPhase = () => {
    if (currentPhase < phases.length - 1) {
      setCurrentPhase(prev => prev + 1);
    }
  };

  const renderPhaseContent = () => {
    switch(phases[currentPhase].id) {
      case 'tokens': return <TokenTable tokens={data.tokens} />;
      case 'ast': return <ParseTree ast={data.ast} />;
      case 'dag': return <DagVisualizer ast={data.ast} />;
      case 'symbols': return <SymbolTable symbols={data.symbol_table} />;
      case 'tac': return <TacList tac={data.tac} />;
      default: return null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {data.errors && data.errors.length > 0 && (
        <div className="error-banner fade-in">
          <h4>Compilation Errors Found</h4>
          <ul className="error-list">
            {data.errors.map((err, i) => (
              <li key={i}>Line {err.line}: {err.message}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="phase-nav fade-in">
        {phases.map((phase, index) => (
          <div 
            key={phase.id} 
            className={`phase-tab ${currentPhase === index ? 'active' : ''} ${index > currentPhase ? 'disabled' : ''}`}
            onClick={() => index <= currentPhase && setCurrentPhase(index)}
            style={{ opacity: index > currentPhase ? 0.5 : 1, cursor: index > currentPhase ? 'not-allowed' : 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              {phase.icon}
              {phase.label}
            </div>
          </div>
        ))}
      </div>

      <div style={{ flex: 1, backgroundColor: 'var(--bg-primary)', borderRadius: '8px', border: '1px solid var(--border-color)', position: 'relative', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {renderPhaseContent()}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', display: 'flex', alignItems: 'center' }}>
          Step {currentPhase + 1} of {phases.length}
        </div>
        <button 
          className="btn" 
          onClick={handleNextPhase} 
          disabled={currentPhase === phases.length - 1}
        >
          Next Phase <FaStepForward />
        </button>
      </div>
    </div>
  );
};

export default CompilerVisualizer;
