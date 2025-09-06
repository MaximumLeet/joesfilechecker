const vscode = require('vscode');
/** @type {{ name: string, regex: RegExp }[]} */
const RULES =
  (vscode.workspace.getConfiguration('joesfilechecker').get('rules') ?? [])
  .map((r) => ({ name: r.name, regex: new RegExp(r.regex, r.flags ?? 'gi') }));
/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
    const diagnostics = vscode.languages.createDiagnosticCollection('joesfilechecker');
    context.subscriptions.push(diagnostics);

    // Scan current file
    context.subscriptions.push(
        vscode.commands.registerCommand('joesfilechecker.scanCurrentFile', async () => {
            diagnostics.clear();

            const currFile = vscode.window.activeTextEditor;
            if (!currFile) {
                vscode.window.showInformationMessage('No file is currently open :(');
                return;
            };
            const file = currFile.document;
            const text = currFile.document.getText();
            const diags = [];
            for (const {name, regex} of RULES) {
                regex.lastIndex = 0;
                let match;
                while ((match = regex.exec(text))) {
                    const start = file.positionAt(match.index);
                    const end = file.positionAt(match.index + match[0].length);
                    diags.push(new vscode.Diagnostic(
                        new vscode.Range(start, end),
                        name,
                        vscode.DiagnosticSeverity.Warning
                    ));
                    if (match.index === regex.lastIndex) regex.lastIndex++;
                }
                diagnostics.set(file.uri, diags);
            }
            vscode.window.showInformationMessage(`Scan complete: ${diags.length} potential issues in ${file.fileName}`)

        })
    )
}
function deactivate() {}

module.exports = {
	activate,
	deactivate
}