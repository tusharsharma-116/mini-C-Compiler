const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;

app.post('/compile', (req, res) => {
    const code = req.body.code;
    if (!code) {
        return res.status(400).json({ error: 'No code provided' });
    }

    const tempFile = path.join(__dirname, 'temp.cpp');
    const compilerExe = path.join(__dirname, '..', 'compiler', 'compiler.exe');

    fs.writeFileSync(tempFile, code);

    execFile(compilerExe, [tempFile], (error, stdout, stderr) => {
        // We ignore error code because syntax/semantic errors are handled by our compiler and it might return non-zero (though currently it returns 0)
        // We just care about the JSON output in stdout.
        
        try {
            // Find where the JSON starts in case of any warnings printed before
            const jsonStart = stdout.indexOf('{');
            if (jsonStart === -1) {
                throw new Error("No JSON output found. Output: " + stdout + "\nStderr: " + stderr);
            }
            
            const jsonStr = stdout.substring(jsonStart);
            const result = JSON.parse(jsonStr);
            
            res.json(result);
        } catch (e) {
            console.error(e);
            res.status(500).json({ error: 'Failed to parse compiler output', details: e.message, rawOutput: stdout });
        } finally {
            // Clean up temp file
            if (fs.existsSync(tempFile)) {
                fs.unlinkSync(tempFile);
            }
        }
    });
});

app.listen(PORT, () => {
    console.log(`Mini C++ Compiler API running on http://localhost:${PORT}`);
});
