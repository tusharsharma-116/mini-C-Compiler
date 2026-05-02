# Mini C++ Compiler with Graphical Visualization

A full-stack project built to visually demonstrate the internal phases of a compiler for a subset of the C++ language. It comprises a custom-built C/C++ compiler backend (using Lex and Yacc) and a highly interactive, premium dark-themed React web application for step-by-step visualization.

## Features
- **Language Support**: Variables (`int`, `float`), Arithmetic expressions, `if-else` statements, `while` loops, and basic function declarations.
- **Lexical Analysis (Lex/Flex)**: Identifies tokens like keywords, identifiers, numbers, and operators.
- **Syntax Analysis (Yacc/Bison)**: Parses the grammar and builds an Abstract Syntax Tree (AST).
- **Semantic Analysis**: Generates a symbol table tracking variable types and scope levels, and performs basic redeclaration error checking.
- **Intermediate Code Generation**: Traverses the AST to produce Three-Address Code (TAC).
- **Graphical Visualization**: 
  - Real-time syntax highlighting code editor (Monaco Editor).
  - Step-by-step navigation through the compiler phases.
  - Custom UI representations for Tokens, Parse Tree, Symbol Table, and TAC.
  - Premium Dark Theme UI with glassmorphism and subtle animations.

## Architecture
- **Backend (Compiler Engine)**: 
  - Written entirely in C/C++ using Flex and Bison.
  - Output is strictly formatted as a JSON object containing the results of all phases.
- **API Bridge (Node.js/Express)**:
  - Acts as a lightweight proxy receiving C++ code from the frontend, invoking the C compiler executable, and serving the JSON back to the client.
- **Frontend (React/Vite)**:
  - A dynamic SPA that renders the compiler data beautifully.

## Project Structure
\`\`\`
mini-cpp-compiler/
├── compiler/               # C/C++ compiler backend
│   ├── lexer.l             # Flex token definitions
│   ├── parser.y            # Bison grammar rules
│   ├── ast.h / ast.c       # AST and Data structure implementations
│   ├── main.c              # Entry point & JSON generator
│   └── build.bat           # Build script for Windows
├── backend/                # Node.js API Bridge
│   └── server.js           # Express server
└── frontend/               # React Web App
    ├── src/
    │   ├── App.jsx         # Main UI layout and Editor
    │   ├── index.css       # Premium Dark Theme
    │   └── components/     # Phase visualization components
    └── package.json        # Dependencies
\`\`\`

## Running the Application

### 1. Build the Compiler (Windows)
Requires [win_flex_bison](https://github.com/lexxmark/winflexbison) and GCC.
\`\`\`bash
cd compiler
.\build.bat
\`\`\`

### 2. Start the Backend API
Requires Node.js.
\`\`\`bash
cd backend
npm install
node server.js
\`\`\`
*Runs on port 3001*

### 3. Start the Frontend Web App
Requires Node.js.
\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`
*Runs on port 5173*

Open `http://localhost:5173` in your browser. Type your C++ code, click "Compile", and step through the magic!
