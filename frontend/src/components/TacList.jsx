import React from 'react';

const TacList = ({ tac }) => {
  if (!tac || tac.length === 0) {
    return (
      <div className="empty-state">
        <div>No Intermediate Code generated.</div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <table className="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Operator</th>
            <th>Arg 1</th>
            <th>Arg 2</th>
            <th>Result</th>
            <th>Code</th>
          </tr>
        </thead>
        <tbody>
          {tac.map((instr, index) => {
            let codeRepresentation = "";
            if (instr.op === "=") {
              codeRepresentation = `${instr.result} = ${instr.arg1}`;
            } else if (instr.op === "ret") {
              codeRepresentation = `return ${instr.arg1}`;
            } else if (instr.op === "func") {
              codeRepresentation = `function ${instr.arg1}:`;
            } else if (instr.op === "param") {
              codeRepresentation = `param ${instr.arg1}`;
            } else if (instr.op === "call") {
              codeRepresentation = `${instr.result} = call ${instr.arg1}`;
            } else {
              codeRepresentation = `${instr.result} = ${instr.arg1} ${instr.op} ${instr.arg2}`;
            }

            return (
              <tr key={index}>
                <td>{index + 1}</td>
                <td style={{ color: 'var(--warning)' }}>{instr.op}</td>
                <td>{instr.arg1 || '-'}</td>
                <td>{instr.arg2 || '-'}</td>
                <td style={{ color: 'var(--success)' }}>{instr.result || '-'}</td>
                <td style={{ fontFamily: 'JetBrains Mono', color: '#a78bfa' }}>
                  {codeRepresentation}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default TacList;
