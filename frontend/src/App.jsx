import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import axios from 'axios';
import { FaPlay, FaTerminal } from 'react-icons/fa';
import CompilerVisualizer from './components/CompilerVisualizer';
import './index.css';

const DEFAULT_CODE = `int main() {
    int a = 10;
    float b = 20.5;
    
    // Semantic error example: undeclared variable
    // c = a + b;
    
    if (a < 15) {
        b = b * 2;
    } else {
        b = b / 2;
    }
    
    while (a > 0) {
        a = a - 1;
    }
    
    return a;
}`;

function App() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [isCompiling, setIsCompiling] = useState(false);
  const [compilerData, setCompilerData] = useState(null);
  const [serverError, setServerError] = useState(null);

  const handleCompile = async () => {
    setIsCompiling(true);
    setServerError(null);
    try {
      const response = await axios.post('http://localhost:3001/compile', { code });
      setCompilerData(response.data);
    } catch (err) {
      console.error(err);
      setServerError(err.response?.data?.details || err.message || "Failed to connect to the compiler backend.");
    } finally {
      setIsCompiling(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1><FaTerminal /> Mini C++ Compiler Visualizer</h1>
        <button className="btn" onClick={handleCompile} disabled={isCompiling}>
          {isCompiling ? 'Compiling...' : <><FaPlay /> Compile Code</>}
        </button>
      </header>
      
      <main className="main-content">
        <div className="editor-pane">
          <div className="pane-header">
            <span>Source Code (C++ Subset)</span>
            <span className="badge badge-keyword">Input</span>
          </div>
          <div className="editor-container">
            <Editor
              height="100%"
              defaultLanguage="cpp"
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value)}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: "'JetBrains Mono', monospace",
                lineHeight: 1.6,
                padding: { top: 16 }
              }}
            />
          </div>
        </div>
        
        <div className="visualizer-pane">
          <div className="pane-header">
            <span>Compilation Phases Visualization</span>
            <span className="badge badge-identifier">Output</span>
          </div>
          <div className="visualizer-content">
            {serverError ? (
              <div className="error-banner">
                <h4>Backend Server Error</h4>
                <p>{serverError}</p>
                <p style={{ marginTop: '1rem', fontSize: '0.85rem' }}>Make sure the Node.js backend is running on port 3001 and the C compiler was built successfully.</p>
              </div>
            ) : (
              <CompilerVisualizer data={compilerData} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
