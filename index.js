// GLOBALNE REJESTRY STANU
let editorInstance = null;
let models = {};
let currentTab = 'html';
let currentTheme = 'cyber-orange'; // Domyślny stan: cyber-orange, cyber-light, dragan
let currentLayout = 'editor-only'; // Domyślny widok: editor-only, split, preview-only
let isPreviewRunning = false; // Stan preview - czy jest uruchomione

// KLUCZE LOCALSTORAGE
const STORAGE_KEYS = {
    SETTINGS: 'monaco_editor_settings',
    CONTENT: 'monaco_editor_content',
    THEME: 'monaco_editor_theme',
    CURRENT_TAB: 'monaco_editor_current_tab'
};

// FUNKCJE ZAPISYWANIA DO LOCALSTORAGE
function saveSettingsToStorage() {
    try {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(editorSettings));
        console.log('Ustawienia zapisane do localStorage');
    } catch (e) {
        console.error('Błąd zapisywania ustawień:', e);
    }
}

function loadSettingsFromStorage() {
    try {
        const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
        if (saved) {
            const parsed = JSON.parse(saved);
            // Merge z domyślnymi ustawieniami (dla nowych opcji)
            editorSettings = { ...editorSettings, ...parsed };
            console.log('Ustawienia wczytane z localStorage');
            return true;
        }
    } catch (e) {
        console.error('Błąd wczytywania ustawień:', e);
    }
    return false;
}

function saveContentToStorage() {
    try {
        if (!models.html || !models.css || !models.js) return;

        const content = {
            html: models.html.getValue(),
            css: models.css.getValue(),
            js: models.js.getValue(),
            timestamp: Date.now()
        };

        localStorage.setItem(STORAGE_KEYS.CONTENT, JSON.stringify(content));
        console.log('Zawartość zapisana do localStorage');
    } catch (e) {
        console.error('Błąd zapisywania zawartości:', e);
    }
}

function loadContentFromStorage() {
    try {
        const saved = localStorage.getItem(STORAGE_KEYS.CONTENT);
        if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed.html !== undefined && parsed.css !== undefined && parsed.js !== undefined) {
                console.log('Zawartość wczytana z localStorage');
                return parsed;
            }
        }
    } catch (e) {
        console.error('Błąd wczytywania zawartości:', e);
    }
    return null;
}

function saveThemeToStorage() {
    try {
        localStorage.setItem(STORAGE_KEYS.THEME, currentTheme);
    } catch (e) {
        console.error('Błąd zapisywania motywu:', e);
    }
}

function loadThemeFromStorage() {
    try {
        const saved = localStorage.getItem(STORAGE_KEYS.THEME);
        // Obsługa starych wartości (dark/light) dla kompatybilności wstecznej
        if (saved === 'dark') {
            currentTheme = 'cyber-orange';
            return true;
        } else if (saved === 'light') {
            currentTheme = 'cyber-light';
            return true;
        } else if (saved === 'cyber-orange' || saved === 'cyber-light' || saved === 'dragan') {
            currentTheme = saved;
            return true;
        }
    } catch (e) {
        console.error('Błąd wczytywania motywu:', e);
    }
    return false;
}

function saveCurrentTabToStorage() {
    try {
        localStorage.setItem(STORAGE_KEYS.CURRENT_TAB, currentTab);
    } catch (e) {
        console.error('Błąd zapisywania aktualnej karty:', e);
    }
}

function loadCurrentTabFromStorage() {
    try {
        const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_TAB);
        if (saved === 'html' || saved === 'css' || saved === 'js') {
            currentTab = saved;
            return true;
        }
    } catch (e) {
        console.error('Błąd wczytywania aktualnej karty:', e);
    }
    return false;
}
let editorSettings = {
    fontSize: 14,
    lineHeight: 24,
    minimap: true,
    cursorStyle: 'block',
    cursorBlinking: 'phase',
    roundedSelection: false,
    scrollBeyondLastLine: false,
    wordWrap: 'off',
    fontFamily: '"JetBrains Mono", monospace',
    tabSize: 4,
    insertSpaces: true,
    renderWhitespace: 'none',
    renderLineHighlight: 'all',
    renderIndentGuides: true,
    formatOnPaste: false,
    formatOnType: false,
    suggestOnTriggerCharacters: true,
    acceptSuggestionOnEnter: 'on',
    quickSuggestions: true,
    autoClosingBrackets: 'always',
    autoClosingQuotes: 'always',
    autoIndent: 'full',
    bracketPairColorization: { enabled: true },
    colorDecorators: true,
    folding: true,
    showFoldingControls: 'always',
    matchBrackets: 'always',
    occurrencesHighlight: true,
    selectionHighlight: true,
    codeLens: false,
    links: true,
    mouseWheelZoom: false,
    multiCursorModifier: 'alt',
    dragAndDrop: true,
    emptySelectionClipboard: true,
    copyWithSyntaxHighlighting: true,
    smoothScrolling: false,
    cursorSmoothCaretAnimation: 'off',
    cursorSurroundingLines: 0,
    cursorSurroundingLinesStyle: 'default',
    stickyScroll: { enabled: false },
    guides: {
        bracketPairs: false,
        indentation: true,
        highlightActiveIndentation: false
    }
};

// DOMYŚLNY KOD
const defaultCode = {
    html: `<!-- WEB_STACK: INDEX -->
<div class="cyber-container">
    <h1>SYSTEM ONLINE</h1>
    <p>Inicjalizacja protokołu...</p>
    <button id="actionBtn">AKTYWUJ</button>
    <div id="output"></div>
</div>`,
    css: `/* WEB_STACK: STYLE */
body {
    background: #000;
    color: #0f0;
    font-family: monospace;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    margin: 0;
}
.cyber-container {
    border: 1px solid #0f0;
    padding: 2rem;
    text-align: center;
}
button {
    background: #0f0;
    color: #000;
    border: none;
    padding: 10px 20px;
    font-family: monospace;
    cursor: pointer;
    font-weight: bold;
}
button:hover {
    background: #fff;
}`,
    js: `// WEB_STACK: LOGIC
document.getElementById('actionBtn').addEventListener('click', () => {
    const output = document.getElementById('output');
    output.innerHTML = '<br>[OK] POŁĄCZENIE NAWIĄZANE';
    console.log('System: Akcja wykonana');
});`
};

// KONFIGURACJA ŚCIEŻKI DO MONACO
require.config({ paths: { 'vs': 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.44.0/min/vs' } });

// INICJALIZACJA EDYTORA
require(['vs/editor/editor.main'], function () {

    document.getElementById('loader').style.display = 'none';

    // DEFINICJA MOTYWU DARK (CYBER-ORANGE)
    monaco.editor.defineTheme('cyber-orange', {
        base: 'vs-dark',
        inherit: true,
        rules: [
            // OGÓLNE
            { token: 'comment', foreground: '8d8d8d', fontStyle: 'italic' },
            { token: 'keyword', foreground: 'ff7300', fontStyle: 'bold' },
            { token: 'string', foreground: 'e6e6e6' },
            { token: 'number', foreground: 'ffaa44' },
            { token: 'identifier', foreground: 'ffffff' },
            { token: 'type', foreground: 'ff7300' },
            { token: 'delimiter', foreground: '8d8d8d' },
            { token: 'operator', foreground: 'ff7300' },
            { token: 'regexp', foreground: '4ec9b0' },

            // HTML
            { token: 'tag', foreground: 'ff7300', fontStyle: 'bold' },
            { token: 'tag.html', foreground: 'ff7300', fontStyle: 'bold' },
            { token: 'attribute.name', foreground: '9cdcfe' },
            { token: 'attribute.name.html', foreground: '9cdcfe' },
            { token: 'attribute.value', foreground: 'ce9178' },
            { token: 'attribute.value.html', foreground: 'ce9178' },
            { token: 'metatag', foreground: '569cd6' },
            { token: 'metatag.content.html', foreground: 'd4d4d4' },

            // CSS
            { token: 'tag.css', foreground: '4ec9b0' },
            { token: 'attribute.name.css', foreground: '9cdcfe' },
            { token: 'attribute.value.css', foreground: 'ce9178' },
            { token: 'string.css', foreground: 'ce9178' },
            { token: 'number.css', foreground: 'b5cea8' },
            { token: 'keyword.css', foreground: '569cd6', fontStyle: 'bold' },
            { token: 'type.css', foreground: '4ec9b0' },
            { token: 'comment.css', foreground: '6a9955', fontStyle: 'italic' },
            { token: 'variable.css', foreground: '9cdcfe' },
            { token: 'variable.predefined.css', foreground: '569cd6' },
            { token: 'punctuation.definition.entity.css', foreground: 'd4d4d4' },

            // JAVASCRIPT
            { token: 'keyword.js', foreground: '569cd6', fontStyle: 'bold' },
            { token: 'string.js', foreground: 'ce9178' },
            { token: 'number.js', foreground: 'b5cea8' },
            { token: 'identifier.js', foreground: '9cdcfe' },
            { token: 'type.js', foreground: '4ec9b0' },
            { token: 'comment.js', foreground: '6a9955', fontStyle: 'italic' },
            { token: 'comment.block.js', foreground: '6a9955', fontStyle: 'italic' },
            { token: 'comment.line.js', foreground: '6a9955', fontStyle: 'italic' },
            { token: 'variable.js', foreground: '9cdcfe' },
            { token: 'variable.predefined.js', foreground: '569cd6' },
            { token: 'function.js', foreground: 'dcdcaa' },
            { token: 'function.call.js', foreground: 'dcdcaa' },
            { token: 'property.js', foreground: '9cdcfe' },
            { token: 'operator.js', foreground: 'd4d4d4' },
            { token: 'regexp.js', foreground: 'd16969' },
            { token: 'constant.js', foreground: '4fc1ff' },
            { token: 'constant.numeric.js', foreground: 'b5cea8' },
            { token: 'constant.language.js', foreground: '569cd6' },
            { token: 'support.function.js', foreground: 'dcdcaa' },
            { token: 'support.class.js', foreground: '4ec9b0' },
            { token: 'support.type.js', foreground: '4ec9b0' },
            { token: 'support.variable.js', foreground: '9cdcfe' },
            { token: 'entity.name.function.js', foreground: 'dcdcaa' },
            { token: 'entity.name.class.js', foreground: '4ec9b0' },
            { token: 'entity.name.type.js', foreground: '4ec9b0' },
            { token: 'storage.type.js', foreground: '569cd6', fontStyle: 'bold' },
            { token: 'storage.modifier.js', foreground: '569cd6', fontStyle: 'bold' },
            { token: 'punctuation.definition.string.js', foreground: 'ce9178' },
            { token: 'punctuation.definition.comment.js', foreground: '6a9955' }
        ],
        colors: {
            'editor.background': '#121212',
            'editor.foreground': '#e9ecef',
            'editorCursor.foreground': '#ff7300',
            'editor.lineHighlightBackground': '#1a1a1a',
            'editorLineNumber.foreground': '#8d8d8d',
            'editor.selectionBackground': '#2a2a2a',
            'scrollbarSlider.background': '#2a2a2a',
            'scrollbarSlider.hoverBackground': '#ff7300',
            'scrollbarSlider.activeBackground': '#ff7300',
            'editorWidget.background': '#000000',
            'editorWidget.border': '#ff7300',
            'list.activeSelectionBackground': '#ff7300',
            'list.activeSelectionForeground': '#000000',
            'list.hoverBackground': '#1a1a1a',
            'input.background': '#121212',
            'input.foreground': '#e9ecef',
            'input.border': '#2a2a2a',
            'dropdown.background': '#1a1a1a',
            'dropdown.border': '#2a2a2a',
            'dropdown.foreground': '#e9ecef',
            'peekView.border': '#ff7300',
            'peekViewEditor.background': '#121212',
            'peekViewResult.background': '#1a1a1a',
            'peekViewTitle.background': '#000000',
            'peekViewTitleLabel.foreground': '#ff7300',
            'button.background': '#1a1a1a',
            'button.foreground': '#e9ecef',
            'button.hoverBackground': '#ff7300',
            'button.border': '#2a2a2a'
        }
    });

    // DEFINICJA MOTYWU LIGHT (CYBER-LIGHT)
    monaco.editor.defineTheme('cyber-light', {
        base: 'vs', // Light base
        inherit: true,
        rules: [
            // OGÓLNE
            { token: 'comment', foreground: '6c757d', fontStyle: 'italic' },
            { token: 'keyword', foreground: 'ff7300', fontStyle: 'bold' },
            { token: 'string', foreground: '1a1a1a' },
            { token: 'number', foreground: 'd97706' },
            { token: 'identifier', foreground: '212529' },
            { token: 'type', foreground: 'ff7300' },
            { token: 'delimiter', foreground: '6c757d' },
            { token: 'operator', foreground: 'ff7300' },
            { token: 'regexp', foreground: '059669' },

            // HTML
            { token: 'tag', foreground: 'ff7300', fontStyle: 'bold' },
            { token: 'tag.html', foreground: 'ff7300', fontStyle: 'bold' },
            { token: 'attribute.name', foreground: '0369a1' },
            { token: 'attribute.name.html', foreground: '0369a1' },
            { token: 'attribute.value', foreground: 'c2410c' },
            { token: 'attribute.value.html', foreground: 'c2410c' },
            { token: 'metatag', foreground: '0284c7' },
            { token: 'metatag.content.html', foreground: '1a1a1a' },

            // CSS
            { token: 'tag.css', foreground: '059669' },
            { token: 'attribute.name.css', foreground: '0369a1' },
            { token: 'attribute.value.css', foreground: 'c2410c' },
            { token: 'string.css', foreground: 'c2410c' },
            { token: 'number.css', foreground: '16a34a' },
            { token: 'keyword.css', foreground: '0284c7', fontStyle: 'bold' },
            { token: 'type.css', foreground: '059669' },
            { token: 'comment.css', foreground: '6b7280', fontStyle: 'italic' },
            { token: 'variable.css', foreground: '0369a1' },
            { token: 'variable.predefined.css', foreground: '0284c7' },
            { token: 'punctuation.definition.entity.css', foreground: '1a1a1a' },

            // JAVASCRIPT
            { token: 'keyword.js', foreground: '0284c7', fontStyle: 'bold' },
            { token: 'string.js', foreground: 'c2410c' },
            { token: 'number.js', foreground: '16a34a' },
            { token: 'identifier.js', foreground: '0369a1' },
            { token: 'type.js', foreground: '059669' },
            { token: 'comment.js', foreground: '6b7280', fontStyle: 'italic' },
            { token: 'comment.block.js', foreground: '6b7280', fontStyle: 'italic' },
            { token: 'comment.line.js', foreground: '6b7280', fontStyle: 'italic' },
            { token: 'variable.js', foreground: '0369a1' },
            { token: 'variable.predefined.js', foreground: '0284c7' },
            { token: 'function.js', foreground: 'b45309' },
            { token: 'function.call.js', foreground: 'b45309' },
            { token: 'property.js', foreground: '0369a1' },
            { token: 'operator.js', foreground: '1a1a1a' },
            { token: 'regexp.js', foreground: 'dc2626' },
            { token: 'constant.js', foreground: '0284c7' },
            { token: 'constant.numeric.js', foreground: '16a34a' },
            { token: 'constant.language.js', foreground: '0284c7' },
            { token: 'support.function.js', foreground: 'b45309' },
            { token: 'support.class.js', foreground: '059669' },
            { token: 'support.type.js', foreground: '059669' },
            { token: 'support.variable.js', foreground: '0369a1' },
            { token: 'entity.name.function.js', foreground: 'b45309' },
            { token: 'entity.name.class.js', foreground: '059669' },
            { token: 'entity.name.type.js', foreground: '059669' },
            { token: 'storage.type.js', foreground: '0284c7', fontStyle: 'bold' },
            { token: 'storage.modifier.js', foreground: '0284c7', fontStyle: 'bold' },
            { token: 'punctuation.definition.string.js', foreground: 'c2410c' },
            { token: 'punctuation.definition.comment.js', foreground: '6b7280' }
        ],
        colors: {
            'editor.background': '#f8f9fa',
            'editor.foreground': '#212529',
            'editorCursor.foreground': '#ff7300',
            'editor.lineHighlightBackground': '#e9ecef',
            'editorLineNumber.foreground': '#6c757d',
            'editor.selectionBackground': '#dee2e6',
            'scrollbarSlider.background': '#dee2e6',
            'scrollbarSlider.hoverBackground': '#ff7300',
            'scrollbarSlider.activeBackground': '#ff7300',
            'editorWidget.background': '#ffffff',
            'editorWidget.border': '#ff7300',
            'list.activeSelectionBackground': '#ff7300',
            'list.activeSelectionForeground': '#ffffff',
            'list.hoverBackground': '#e9ecef',
            'input.background': '#f8f9fa',
            'input.foreground': '#212529',
            'input.border': '#dee2e6',
            'dropdown.background': '#e9ecef',
            'dropdown.border': '#dee2e6',
            'dropdown.foreground': '#212529',
            'peekView.border': '#ff7300',
            'peekViewEditor.background': '#f8f9fa',
            'peekViewResult.background': '#e9ecef',
            'peekViewTitle.background': '#ffffff',
            'peekViewTitleLabel.foreground': '#ff7300',
            'button.background': '#e9ecef',
            'button.foreground': '#212529',
            'button.hoverBackground': '#ff7300',
            'button.border': '#dee2e6'
        }
    });

    // DEFINICJA MOTYWU DRAGAN (z rozszerzenia miladfathy.dragan-color-theme)
    monaco.editor.defineTheme('dragan', {
        base: 'vs-dark',
        inherit: true,
        rules: [
            // OGÓLNE
            { token: 'comment', foreground: '4d595f', fontStyle: 'bold' },
            { token: 'keyword', foreground: 'b267e6', fontStyle: 'bold' },
            { token: 'string', foreground: '21fd6b' },
            { token: 'number', foreground: 'F39C12' },
            { token: 'identifier', foreground: '00ffd9', fontStyle: 'bold' },
            { token: 'type', foreground: 'f859b1' },
            { token: 'delimiter', foreground: 'aaa8a8ec' },
            { token: 'operator', foreground: '2493fa' },
            { token: 'regexp', foreground: '21fd6b' },

            // HTML
            { token: 'tag', foreground: '00B2FF', fontStyle: 'bold' },
            { token: 'tag.html', foreground: '00B2FF', fontStyle: 'bold' },
            { token: 'attribute.name', foreground: 'fed404', fontStyle: 'bold' },
            { token: 'attribute.name.html', foreground: 'fed404', fontStyle: 'bold' },
            { token: 'attribute.value', foreground: '37E7AC' },
            { token: 'attribute.value.html', foreground: '37E7AC' },
            { token: 'metatag', foreground: '1ab2f8' },
            { token: 'metatag.content.html', foreground: 'c5c5c5' },
            { token: 'entity.other.attribute-name.id.html', foreground: 'f64ab4' },
            { token: 'punctuation.definition.tag.html', foreground: '0587c4' },

            // CSS
            { token: 'tag.css', foreground: '00B2FF', fontStyle: 'bold' },
            { token: 'attribute.name.css', foreground: '37E7AC' },
            { token: 'attribute.value.css', foreground: 'FED604' },
            { token: 'string.css', foreground: 'FED604' },
            { token: 'number.css', foreground: 'FED604' },
            { token: 'keyword.css', foreground: 'ab54fd', fontStyle: 'bold' },
            { token: 'type.css', foreground: '37E7AC' },
            { token: 'comment.css', foreground: '4d595f', fontStyle: 'bold' },
            { token: 'variable.css', foreground: 'f15a4c' },
            { token: 'variable.predefined.css', foreground: 'f15a4c' },
            { token: 'entity.other.attribute-name.class.css', foreground: 'c34ef1', fontStyle: 'bold' },
            { token: 'entity.other.attribute-name.id.css', foreground: 'CC6699', fontStyle: 'bold' },
            { token: 'support.type.property-name.css', foreground: '37E7AC' },
            { token: 'constant.other.color.rgb-value.hex.css', foreground: 'FED604' },
            { token: 'constant.numeric.css', foreground: 'FED604' },
            { token: 'keyword.control.at-rule.media.css', foreground: 'ab54fd' },
            { token: 'support.function.misc.css', foreground: 'F39C12' },
            { token: 'support.function.calc.css', foreground: 'F39C12' },
            { token: 'support.function.gradient.css', foreground: 'F39C12' },
            { token: 'entity.other.attribute-name.pseudo-class.css', foreground: 'd63384' },

            // JAVASCRIPT
            { token: 'keyword.js', foreground: 'b267e6', fontStyle: 'bold' },
            { token: 'string.js', foreground: '21fd6b' },
            { token: 'number.js', foreground: 'F39C12' },
            { token: 'identifier.js', foreground: '00ffd9', fontStyle: 'bold' },
            { token: 'type.js', foreground: 'f859b1' },
            { token: 'comment.js', foreground: '4D595F', fontStyle: 'bold' },
            { token: 'comment.block.js', foreground: '4D595F', fontStyle: 'bold' },
            { token: 'comment.line.js', foreground: '4D595F', fontStyle: 'bold' },
            { token: 'variable.js', foreground: '00ffd9', fontStyle: 'bold' },
            { token: 'variable.predefined.js', foreground: '00ffd9', fontStyle: 'bold' },
            { token: 'variable.parameter.js', foreground: '00ffd9' },
            { token: 'function.js', foreground: 'FED604', fontStyle: 'bold' },
            { token: 'function.call.js', foreground: 'FED604', fontStyle: 'bold' },
            { token: 'entity.name.function.js', foreground: 'FED604', fontStyle: 'bold' },
            { token: 'property.js', foreground: 'FED604', fontStyle: 'bold' },
            { token: 'variable.other.property.js', foreground: 'FED604', fontStyle: 'bold' },
            { token: 'operator.js', foreground: 'E2E2E2EC' },
            { token: 'regexp.js', foreground: '21fd6b' },
            { token: 'constant.js', foreground: '2493fa', fontStyle: 'bold' },
            { token: 'constant.numeric.js', foreground: 'F39C12' },
            { token: 'constant.language.js', foreground: '2493fa', fontStyle: 'bold' },
            { token: 'constant.language.boolean.true.js', foreground: '46fc55' },
            { token: 'constant.language.boolean.false.js', foreground: 'ee1f18' },
            { token: 'constant.language.null.js', foreground: '2493fa', fontStyle: 'bold' },
            { token: 'constant.language.undefined.js', foreground: '2493fa', fontStyle: 'bold' },
            { token: 'support.function.js', foreground: 'FED604', fontStyle: 'bold' },
            { token: 'support.class.js', foreground: 'f859b1', fontStyle: 'bold' },
            { token: 'support.type.js', foreground: 'f859b1' },
            { token: 'support.variable.js', foreground: '00ffd9', fontStyle: 'bold' },
            { token: 'entity.name.class.js', foreground: 'f859b1' },
            { token: 'entity.name.type.js', foreground: 'f859b1' },
            { token: 'storage.type.js', foreground: 'b267e6', fontStyle: 'bold' },
            { token: 'storage.modifier.js', foreground: 'b267e6', fontStyle: 'bold' },
            { token: 'storage.modifier.async.js', foreground: '2493fa', fontStyle: 'bold' },
            { token: 'variable.language.this.js', foreground: 'f859b1', fontStyle: 'bold' },
            { token: 'meta.function-call.js', foreground: 'F39C12', fontStyle: 'bold' },
            { token: 'variable.other.object.js', foreground: 'F39C12', fontStyle: 'bold' },
            { token: 'string.template.js', foreground: '21fd6b', fontStyle: 'bold' },
            { token: 'punctuation.definition.string.js', foreground: '21fd6b' },
            { token: 'punctuation.definition.comment.js', foreground: '4D595F' },
            { token: 'meta.object-literal.key.js', foreground: 'f15a4c' },
            { token: 'variable.other.readwrite.alias.js', foreground: 'FED604', fontStyle: 'bold' },
            { token: 'support.type.object.module.js', foreground: 'F39C12' }
        ],
        colors: {
            'editor.background': '#17181a',
            'editor.foreground': '#e2e2e2ec',
            'editorCursor.foreground': '#00BCD4',
            'editor.lineHighlightBackground': '#2e2e2e52',
            'editorLineNumber.foreground': '#94949460',
            'editorLineNumber.activeForeground': '#fffffff8',
            'editor.selectionBackground': '#a0a0a033',
            'editor.selectionHighlightBackground': '#47474754',
            'editor.wordHighlightBackground': '#343F56',
            'editor.foldBackground': '#17181A',
            'editorWhitespace.foreground': '#3b3a32',
            'editorIndentGuide.background': '#97a7c826',
            'scrollbarSlider.background': '#252526',
            'scrollbarSlider.hoverBackground': '#2b2b2b',
            'scrollbarSlider.activeBackground': '#ffffff50',
            'editorWidget.background': '#17181a',
            'editorWidget.border': '#585858',
            'editorSuggestWidget.background': '#212224',
            'editorSuggestWidget.foreground': '#cecece',
            'editorSuggestWidget.highlightForeground': '#00BCD4',
            'editorSuggestWidget.selectedBackground': '#1c423cc5',
            'editorSuggestWidget.border': '#585858',
            'editorHoverWidget.background': '#17181a',
            'editorHoverWidget.foreground': '#cecece',
            'list.activeSelectionBackground': '#e6e6e609',
            'list.activeSelectionForeground': '#ffffff',
            'list.focusBackground': '#1a1a17',
            'list.focusForeground': '#fff',
            'list.hoverBackground': '#1E1F21',
            'list.highlightForeground': '#00BCD4',
            'input.background': '#202124',
            'input.foreground': '#f0f0f0',
            'input.border': '#dfdfdf23',
            'input.placeholderForeground': '#c0c0c06e',
            'dropdown.background': '#202124',
            'dropdown.foreground': '#eeeeee',
            'dropdown.border': '#00BCD4',
            'peekView.border': '#00BCD4',
            'peekViewEditor.background': '#17181a',
            'peekViewResult.background': '#17181a',
            'peekViewTitle.background': '#121315',
            'peekViewTitleLabel.foreground': '#00BCD4',
            'button.background': '#04a1b6f6',
            'button.foreground': '#f0f0f0',
            'button.hoverBackground': '#00bbd4a8',
            'button.border': '#00BCD4',
            'findMatchBorder': '#00BCD4',
            'editorGroupHeader.tabsBackground': '#121315',
            'editorGroupHeader.tabsBorder': '#dfdfdf44',
            'tab.activeBackground': '#292828b4',
            'tab.hoverBackground': '#292828b4',
            'tab.inactiveBackground': '#17181ac9',
            'tab.inactiveForeground': '#f0f0f0',
            'tab.unfocusedInactiveForeground': '#00BCD4',
            'editorGutter.addedBackground': '#00BCD4',
            'editorGutter.modifiedBackground': '#938464'
        }
    });

    // ŁADOWANIE ZAPISANYCH DANYCH
    loadSettingsFromStorage();
    loadThemeFromStorage();
    loadCurrentTabFromStorage();

    // Ładowanie zawartości z localStorage lub domyślnej
    const savedContent = loadContentFromStorage();
    const contentToUse = savedContent || defaultCode;

    // TWORZENIE MODELI (BUFORÓW PAMIĘCI)
    models.html = monaco.editor.createModel(contentToUse.html, 'html');
    models.css = monaco.editor.createModel(contentToUse.css, 'css');
    models.js = monaco.editor.createModel(contentToUse.js, 'javascript');

    // Automatyczne zapisywanie zawartości przy zmianach (z debounce)
    let saveContentTimeout = null;
    [models.html, models.css, models.js].forEach(model => {
        model.onDidChangeContent(() => {
            clearTimeout(saveContentTimeout);
            saveContentTimeout = setTimeout(() => {
                saveContentToStorage();
            }, 1000); // Zapisz po 1 sekundzie bez zmian
        });
    });

    // UTWORZENIE INSTANCJI
    editorInstance = monaco.editor.create(document.getElementById('editor-container'), {
        model: models.html,
        theme: currentTheme === 'cyber-light' ? 'cyber-light' : (currentTheme === 'dragan' ? 'dragan' : 'cyber-orange'),
        fontFamily: editorSettings.fontFamily,
        fontSize: editorSettings.fontSize,
        lineHeight: editorSettings.lineHeight,
        roundedSelection: editorSettings.roundedSelection,
        scrollBeyondLastLine: editorSettings.scrollBeyondLastLine,
        minimap: { enabled: editorSettings.minimap },
        automaticLayout: true,
        cursorBlinking: editorSettings.cursorBlinking,
        cursorStyle: editorSettings.cursorStyle,
        wordWrap: 'off', // Zawsze wyłączone - nie zwija tekstu przy zmianie widoku
        tabSize: editorSettings.tabSize,
        insertSpaces: editorSettings.insertSpaces,
        renderWhitespace: editorSettings.renderWhitespace,
        renderLineHighlight: editorSettings.renderLineHighlight,
        renderIndentGuides: editorSettings.renderIndentGuides,
        formatOnPaste: editorSettings.formatOnPaste,
        formatOnType: editorSettings.formatOnType,
        suggestOnTriggerCharacters: editorSettings.suggestOnTriggerCharacters,
        acceptSuggestionOnEnter: editorSettings.acceptSuggestionOnEnter,
        quickSuggestions: editorSettings.quickSuggestions,
        autoClosingBrackets: editorSettings.autoClosingBrackets,
        autoClosingQuotes: editorSettings.autoClosingQuotes,
        autoIndent: editorSettings.autoIndent,
        bracketPairColorization: editorSettings.bracketPairColorization,
        colorDecorators: editorSettings.colorDecorators,
        folding: editorSettings.folding,
        showFoldingControls: editorSettings.showFoldingControls,
        matchBrackets: editorSettings.matchBrackets,
        occurrencesHighlight: editorSettings.occurrencesHighlight,
        selectionHighlight: editorSettings.selectionHighlight,
        codeLens: editorSettings.codeLens,
        links: editorSettings.links,
        mouseWheelZoom: editorSettings.mouseWheelZoom,
        multiCursorModifier: editorSettings.multiCursorModifier,
        dragAndDrop: editorSettings.dragAndDrop,
        emptySelectionClipboard: editorSettings.emptySelectionClipboard,
        copyWithSyntaxHighlighting: editorSettings.copyWithSyntaxHighlighting,
        smoothScrolling: editorSettings.smoothScrolling,
        cursorSmoothCaretAnimation: editorSettings.cursorSmoothCaretAnimation,
        cursorSurroundingLines: editorSettings.cursorSurroundingLines,
        cursorSurroundingLinesStyle: editorSettings.cursorSurroundingLinesStyle,
        stickyScroll: editorSettings.stickyScroll,
        guides: editorSettings.guides,
        // ZAAWANSOWANE PODPOWIEDZI
        suggest: {
            showKeywords: true,
            showSnippets: true,
            showClasses: true,
            showFunctions: true,
            showVariables: true,
            showFields: true,
            showInterfaces: true,
            showStructs: true,
            showModules: true,
            showProperties: true,
            showEvents: true,
            showOperators: true,
            showUnits: true,
            showValues: true,
            showConstants: true,
            showEnums: true,
            showEnumMembers: true,
            showColors: true,
            showFiles: true,
            showReferences: true,
            showFolders: true,
            showTypeParameters: true,
            showIssues: true,
            showUsers: true,
            showText: true,
            showCustomcolors: true,
            showIcons: true
        },
        quickSuggestions: {
            other: true,
            comments: false,
            strings: true
        },
        quickSuggestionsDelay: 100,
        suggestOnTriggerCharacters: true,
        acceptSuggestionOnCommitCharacter: true,
        acceptSuggestionOnEnter: 'on',
        snippetSuggestions: 'top',
        wordBasedSuggestions: 'matchingDocuments',
        suggestSelection: 'first',
        tabCompletion: 'on',
        suggestLocality: 'recentFiles',
        parameterHints: {
            enabled: true,
            cycle: false
        }
    });

    // INICJALIZACJA ZAAWANSOWANYCH PODPOWIEDZI
    initAdvancedSuggestions();

    // INICJALIZACJA MENU KONTEKSTOWEGO
    initContextMenu();

    // SYNCHRONIZACJA PANELU USTAWIEN
    setTimeout(() => {
        syncSettingsPanel();
        // Przełącz na zapisaną kartę
        if (currentTab !== 'html') {
            switchTab(currentTab);
        }
        // Zastosuj zapisany motyw
        const root = document.documentElement;
        const btn = document.getElementById('theme-toggle');
        if (currentTheme === 'cyber-light') {
            root.setAttribute('data-theme', 'light');
            if (btn) btn.innerHTML = '<i class="fas fa-palette btn-icon"></i> THEME: LIGHT';
            monaco.editor.setTheme('cyber-light');
        } else if (currentTheme === 'dragan') {
            root.removeAttribute('data-theme');
            if (btn) btn.innerHTML = '<i class="fas fa-palette btn-icon"></i> THEME: DRAGAN';
            monaco.editor.setTheme('dragan');
        } else {
            // cyber-orange (domyślny)
            root.removeAttribute('data-theme');
            if (btn) btn.innerHTML = '<i class="fas fa-palette btn-icon"></i> THEME: DARK';
            monaco.editor.setTheme('cyber-orange');
        }

        // Zastosuj zapisany layout
        try {
            const savedLayout = localStorage.getItem('monaco_editor_layout');
            if (savedLayout === 'split' || savedLayout === 'preview-only' || savedLayout === 'editor-only') {
                currentLayout = savedLayout;
                const editorWrapper = document.querySelector('.editor-wrapper');
                const layoutBtn = document.getElementById('layout-btn');
                const editorSection = document.querySelector('.editor-section');
                const previewContainer = document.getElementById('preview-container');
                if (editorWrapper && layoutBtn) {
                    editorWrapper.classList.remove('view-editor-only', 'view-split', 'view-preview-only');
                    editorWrapper.classList.add(`view-${currentLayout}`);

                    if (currentLayout === 'split') {
                        layoutBtn.innerHTML = '<i class="fas fa-columns btn-icon"></i> LAYOUT: SPLIT';
                        // Reset inline styles aby przywrócić domyślny 50/50 split
                        if (editorSection) {
                            editorSection.style.width = '';
                        }
                        if (previewContainer) {
                            previewContainer.style.width = '';
                        }
                    } else if (currentLayout === 'preview-only') {
                        layoutBtn.innerHTML = '<i class="fas fa-eye btn-icon"></i> LAYOUT: PREVIEW';
                    } else {
                        layoutBtn.innerHTML = '<i class="fas fa-code btn-icon"></i> LAYOUT: EDITOR';
                    }
                }
            }
        } catch (e) {
            console.error('Błąd wczytywania layoutu:', e);
        }
    }, 100);

});

// SYSTEM RESIZERA - zmiana rozmiaru paneli z magnetic snap
function initResizer() {
    const resizer = document.getElementById('resizer');
    const editorSection = document.querySelector('.editor-section');
    const previewContainer = document.getElementById('preview-container');
    const editorWrapper = document.querySelector('.editor-wrapper');
    const resizeRuler = document.getElementById('resize-ruler');
    const rulerIndicator = resizeRuler?.querySelector('.ruler-indicator');
    const rulerLabel = rulerIndicator?.querySelector('.ruler-indicator-label');

    if (!resizer || !editorSection || !previewContainer || !resizeRuler) return;

    // --- Resizer Logic ---
    let isResizing = false;
    const SNAP_THRESHOLD = 2.5;
    const SNAP_POINTS = [25, 50, 75];

    // Funkcja do tworzenia ticków na ruler
    function createRulerTicks() {
        // Usuń istniejące ticki
        const existingTicks = resizeRuler.querySelectorAll('.ruler-tick');
        existingTicks.forEach(tick => tick.remove());

        // Dodaj ticki dla każdego punktu snap
        SNAP_POINTS.forEach((point) => {
            const tick = document.createElement('div');
            tick.className = 'ruler-tick';
            if (point === 50) {
                tick.classList.add('center');
            }
            tick.style.left = point + '%';
            resizeRuler.appendChild(tick);
        });
    }

    // Inicjalizuj ticki
    createRulerTicks();

    resizer.addEventListener('mousedown', function (e) {
        if (!editorWrapper.classList.contains('view-split')) return;

        isResizing = true;
        resizer.classList.add('active');
        resizeRuler.classList.add('active');
        editorWrapper.classList.add('resizing'); // Dodaj klasę do wyłączenia pointer-events na iframe
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
        e.preventDefault();
        e.stopPropagation();
    });

    let rafId = null;
    let lastLayoutTime = 0;
    const LAYOUT_THROTTLE = 16; // ~60fps

    document.addEventListener('mousemove', function (e) {
        if (!isResizing) return;

        // Użyj requestAnimationFrame dla płynności
        if (rafId) {
            cancelAnimationFrame(rafId);
        }

        rafId = requestAnimationFrame(() => {
            const containerRect = editorWrapper.getBoundingClientRect();
            const x = e.clientX - containerRect.left;
            let percent = (x / containerRect.width) * 100;

            // Ograniczenia 10-90%
            if (percent < 10) percent = 10;
            if (percent > 90) percent = 90;

            // Magnetic snap - zapisz oryginalny percent
            const originalPercent = percent;
            let snapped = false;
            let snappedPercent = percent;

            for (let point of SNAP_POINTS) {
                if (Math.abs(percent - point) < SNAP_THRESHOLD) {
                    snappedPercent = point;
                    snapped = true;
                    break;
                }
            }

            // Ustaw szerokości paneli (użyj snapped percent dla magnetic snap)
            editorSection.style.width = `${snappedPercent}%`;
            previewContainer.style.width = `${100 - snappedPercent}%`;

            // Zaktualizuj ruler - użyj snapped pozycji gdy jest snap, inaczej rzeczywistej pozycji kursora
            if (rulerIndicator && resizeRuler) {
                const rulerRect = resizeRuler.getBoundingClientRect();
                let rulerX;

                if (snapped) {
                    // Gdy jest snap, użyj snapped pozycji
                    rulerX = (snappedPercent / 100) * rulerRect.width;
                } else {
                    // Gdy nie ma snap, użyj rzeczywistej pozycji kursora
                    rulerX = e.clientX - rulerRect.left;
                }

                const minX = (10 / 100) * rulerRect.width;
                const maxX = (90 / 100) * rulerRect.width;
                const clampedX = Math.max(minX, Math.min(maxX, rulerX));
                rulerIndicator.style.left = clampedX + 'px';
            }
            if (rulerLabel) {
                rulerLabel.textContent = `${Math.round(snappedPercent)}%`;
            }

            // Wizualne wskazanie snap
            if (rulerIndicator) {
                if (snapped) {
                    rulerIndicator.style.filter = "brightness(1.2)";
                    if (rulerLabel) rulerLabel.style.fontWeight = "900";
                } else {
                    rulerIndicator.style.filter = "none";
                    if (rulerLabel) rulerLabel.style.fontWeight = "bold";
                }
            }

            // Throttle layout() - wywołuj max raz na 16ms (~60fps)
            const now = performance.now();
            if (now - lastLayoutTime >= LAYOUT_THROTTLE) {
                if (editorInstance) {
                    editorInstance.layout();
                }
                lastLayoutTime = now;
            }
        });
    });

    document.addEventListener('mouseup', function (e) {
        if (isResizing) {
            // Anuluj pending animation frame
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }

            isResizing = false;
            resizer.classList.remove('active');
            resizeRuler.classList.remove('active');
            editorWrapper.classList.remove('resizing');
            document.body.style.cursor = 'default';
            document.body.style.removeProperty('user-select');

            // Odśwież layout edytora po zakończeniu resize
            if (editorInstance) {
                editorInstance.layout();
            }
        }
    });
}

// Inicjalizuj resizer po załadowaniu
document.addEventListener('DOMContentLoaded', () => {
    initResizer();
});

// SYSTEM ZAAWANSOWANYCH PODPOWIEDZI
function initAdvancedSuggestions() {
    if (!monaco || !monaco.languages) return;

    // PODPOWIEDZI DLA HTML
    monaco.languages.registerCompletionItemProvider('html', {
        provideCompletionItems: function (model, position) {
            const word = model.getWordUntilPosition(position);
            const range = {
                startLineNumber: position.lineNumber,
                endLineNumber: position.lineNumber,
                startColumn: word.startColumn,
                endColumn: word.endColumn
            };

            // Podpowiedzi dla tagów HTML
            const htmlTags = [
                { label: 'div', kind: monaco.languages.CompletionItemKind.Class, insertText: 'div', documentation: 'Block-level container element' },
                { label: 'span', kind: monaco.languages.CompletionItemKind.Class, insertText: 'span', documentation: 'Inline container element' },
                { label: 'p', kind: monaco.languages.CompletionItemKind.Class, insertText: 'p', documentation: 'Paragraph element' },
                { label: 'h1', kind: monaco.languages.CompletionItemKind.Class, insertText: 'h1', documentation: 'Heading level 1' },
                { label: 'h2', kind: monaco.languages.CompletionItemKind.Class, insertText: 'h2', documentation: 'Heading level 2' },
                { label: 'h3', kind: monaco.languages.CompletionItemKind.Class, insertText: 'h3', documentation: 'Heading level 3' },
                { label: 'button', kind: monaco.languages.CompletionItemKind.Function, insertText: 'button', documentation: 'Clickable button element' },
                { label: 'input', kind: monaco.languages.CompletionItemKind.Function, insertText: 'input', documentation: 'Input field element' },
                { label: 'form', kind: monaco.languages.CompletionItemKind.Class, insertText: 'form', documentation: 'Form container' },
                { label: 'img', kind: monaco.languages.CompletionItemKind.Function, insertText: 'img', documentation: 'Image element' },
                { label: 'a', kind: monaco.languages.CompletionItemKind.Function, insertText: 'a', documentation: 'Anchor/link element' },
                { label: 'ul', kind: monaco.languages.CompletionItemKind.Class, insertText: 'ul', documentation: 'Unordered list' },
                { label: 'ol', kind: monaco.languages.CompletionItemKind.Class, insertText: 'ol', documentation: 'Ordered list' },
                { label: 'li', kind: monaco.languages.CompletionItemKind.Class, insertText: 'li', documentation: 'List item' },
                { label: 'section', kind: monaco.languages.CompletionItemKind.Class, insertText: 'section', documentation: 'Section element' },
                { label: 'article', kind: monaco.languages.CompletionItemKind.Class, insertText: 'article', documentation: 'Article element' },
                { label: 'header', kind: monaco.languages.CompletionItemKind.Class, insertText: 'header', documentation: 'Header element' },
                { label: 'footer', kind: monaco.languages.CompletionItemKind.Class, insertText: 'footer', documentation: 'Footer element' },
                { label: 'nav', kind: monaco.languages.CompletionItemKind.Class, insertText: 'nav', documentation: 'Navigation element' },
                { label: 'main', kind: monaco.languages.CompletionItemKind.Class, insertText: 'main', documentation: 'Main content element' }
            ];

            // Podpowiedzi dla atrybutów HTML
            const htmlAttributes = [
                { label: 'class', kind: monaco.languages.CompletionItemKind.Property, insertText: 'class="$1"', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'CSS class name' },
                { label: 'id', kind: monaco.languages.CompletionItemKind.Property, insertText: 'id="$1"', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Unique identifier' },
                { label: 'style', kind: monaco.languages.CompletionItemKind.Property, insertText: 'style="$1"', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Inline CSS styles' },
                { label: 'onclick', kind: monaco.languages.CompletionItemKind.Event, insertText: 'onclick="$1"', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Click event handler' },
                { label: 'src', kind: monaco.languages.CompletionItemKind.Property, insertText: 'src="$1"', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Source URL' },
                { label: 'href', kind: monaco.languages.CompletionItemKind.Property, insertText: 'href="$1"', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Hyperlink reference' },
                { label: 'alt', kind: monaco.languages.CompletionItemKind.Property, insertText: 'alt="$1"', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Alternative text' },
                { label: 'type', kind: monaco.languages.CompletionItemKind.Property, insertText: 'type="$1"', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Input type' },
                { label: 'placeholder', kind: monaco.languages.CompletionItemKind.Property, insertText: 'placeholder="$1"', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Placeholder text' }
            ];

            return {
                suggestions: [...htmlTags.map(tag => ({ ...tag, range })), ...htmlAttributes.map(attr => ({ ...attr, range }))]
            };
        },
        triggerCharacters: ['<', ' ', '=']
    });

    // PODPOWIEDZI DLA CSS
    monaco.languages.registerCompletionItemProvider('css', {
        provideCompletionItems: function (model, position) {
            const word = model.getWordUntilPosition(position);
            const range = {
                startLineNumber: position.lineNumber,
                endLineNumber: position.lineNumber,
                startColumn: word.startColumn,
                endColumn: word.endColumn
            };

            // Podpowiedzi dla właściwości CSS
            const cssProperties = [
                { label: 'color', kind: monaco.languages.CompletionItemKind.Property, insertText: 'color: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Text color' },
                { label: 'background', kind: monaco.languages.CompletionItemKind.Property, insertText: 'background: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Background color/image' },
                { label: 'background-color', kind: monaco.languages.CompletionItemKind.Property, insertText: 'background-color: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Background color' },
                { label: 'font-size', kind: monaco.languages.CompletionItemKind.Property, insertText: 'font-size: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Font size' },
                { label: 'font-family', kind: monaco.languages.CompletionItemKind.Property, insertText: 'font-family: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Font family' },
                { label: 'font-weight', kind: monaco.languages.CompletionItemKind.Property, insertText: 'font-weight: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Font weight' },
                { label: 'margin', kind: monaco.languages.CompletionItemKind.Property, insertText: 'margin: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Margin' },
                { label: 'padding', kind: monaco.languages.CompletionItemKind.Property, insertText: 'padding: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Padding' },
                { label: 'display', kind: monaco.languages.CompletionItemKind.Property, insertText: 'display: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Display type' },
                { label: 'flex', kind: monaco.languages.CompletionItemKind.Property, insertText: 'flex: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Flexbox property' },
                { label: 'justify-content', kind: monaco.languages.CompletionItemKind.Property, insertText: 'justify-content: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Flexbox justify content' },
                { label: 'align-items', kind: monaco.languages.CompletionItemKind.Property, insertText: 'align-items: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Flexbox align items' },
                { label: 'border', kind: monaco.languages.CompletionItemKind.Property, insertText: 'border: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Border' },
                { label: 'border-radius', kind: monaco.languages.CompletionItemKind.Property, insertText: 'border-radius: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Border radius' },
                { label: 'width', kind: monaco.languages.CompletionItemKind.Property, insertText: 'width: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Width' },
                { label: 'height', kind: monaco.languages.CompletionItemKind.Property, insertText: 'height: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Height' },
                { label: 'position', kind: monaco.languages.CompletionItemKind.Property, insertText: 'position: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Position' },
                { label: 'cursor', kind: monaco.languages.CompletionItemKind.Property, insertText: 'cursor: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Cursor type' },
                { label: 'transition', kind: monaco.languages.CompletionItemKind.Property, insertText: 'transition: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'CSS transition' },
                { label: 'transform', kind: monaco.languages.CompletionItemKind.Property, insertText: 'transform: $1;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'CSS transform' }
            ];

            // Podpowiedzi dla wartości CSS
            const cssValues = [
                { label: 'flex', kind: monaco.languages.CompletionItemKind.Value, insertText: 'flex', documentation: 'Flexbox display' },
                { label: 'grid', kind: monaco.languages.CompletionItemKind.Value, insertText: 'grid', documentation: 'Grid display' },
                { label: 'block', kind: monaco.languages.CompletionItemKind.Value, insertText: 'block', documentation: 'Block display' },
                { label: 'inline', kind: monaco.languages.CompletionItemKind.Value, insertText: 'inline', documentation: 'Inline display' },
                { label: 'none', kind: monaco.languages.CompletionItemKind.Value, insertText: 'none', documentation: 'No display' },
                { label: 'center', kind: monaco.languages.CompletionItemKind.Value, insertText: 'center', documentation: 'Center alignment' },
                { label: 'pointer', kind: monaco.languages.CompletionItemKind.Value, insertText: 'pointer', documentation: 'Pointer cursor' },
                { label: 'relative', kind: monaco.languages.CompletionItemKind.Value, insertText: 'relative', documentation: 'Relative positioning' },
                { label: 'absolute', kind: monaco.languages.CompletionItemKind.Value, insertText: 'absolute', documentation: 'Absolute positioning' },
                { label: 'fixed', kind: monaco.languages.CompletionItemKind.Value, insertText: 'fixed', documentation: 'Fixed positioning' }
            ];

            return {
                suggestions: [...cssProperties.map(prop => ({ ...prop, range })), ...cssValues.map(val => ({ ...val, range }))]
            };
        },
        triggerCharacters: [':', ' ', '-']
    });

    // PODPOWIEDZI DLA JAVASCRIPT
    monaco.languages.registerCompletionItemProvider('javascript', {
        provideCompletionItems: function (model, position) {
            const word = model.getWordUntilPosition(position);
            const range = {
                startLineNumber: position.lineNumber,
                endLineNumber: position.lineNumber,
                startColumn: word.startColumn,
                endColumn: word.endColumn
            };

            // Podpowiedzi dla funkcji JavaScript
            const jsFunctions = [
                { label: 'console.log', kind: monaco.languages.CompletionItemKind.Function, insertText: 'console.log($1);', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Log to console' },
                { label: 'console.error', kind: monaco.languages.CompletionItemKind.Function, insertText: 'console.error($1);', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Log error to console' },
                { label: 'console.warn', kind: monaco.languages.CompletionItemKind.Function, insertText: 'console.warn($1);', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Log warning to console' },
                { label: 'document.getElementById', kind: monaco.languages.CompletionItemKind.Function, insertText: 'document.getElementById(\'$1\')', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Get element by ID' },
                { label: 'document.querySelector', kind: monaco.languages.CompletionItemKind.Function, insertText: 'document.querySelector(\'$1\')', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Query selector' },
                { label: 'document.querySelectorAll', kind: monaco.languages.CompletionItemKind.Function, insertText: 'document.querySelectorAll(\'$1\')', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Query selector all' },
                { label: 'addEventListener', kind: monaco.languages.CompletionItemKind.Function, insertText: 'addEventListener(\'$1\', $2);', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Add event listener' },
                { label: 'setTimeout', kind: monaco.languages.CompletionItemKind.Function, insertText: 'setTimeout(() => {\n\t$1\n}, $2);', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Set timeout' },
                { label: 'setInterval', kind: monaco.languages.CompletionItemKind.Function, insertText: 'setInterval(() => {\n\t$1\n}, $2);', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Set interval' },
                { label: 'fetch', kind: monaco.languages.CompletionItemKind.Function, insertText: 'fetch(\'$1\')\n\t.then(res => res.json())\n\t.then(data => {\n\t\t$2\n\t});', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Fetch API' },
                { label: 'async function', kind: monaco.languages.CompletionItemKind.Function, insertText: 'async function $1($2) {\n\t$3\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Async function' },
                { label: 'arrow function', kind: monaco.languages.CompletionItemKind.Function, insertText: '($1) => {\n\t$2\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Arrow function' }
            ];

            // Podpowiedzi dla zmiennych i słów kluczowych
            const jsKeywords = [
                { label: 'const', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'const $1 = $2;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Constant declaration' },
                { label: 'let', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'let $1 = $2;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Let declaration' },
                { label: 'var', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'var $1 = $2;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Var declaration' },
                { label: 'if', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'if ($1) {\n\t$2\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'If statement' },
                { label: 'for', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'for ($1; $2; $3) {\n\t$4\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'For loop' },
                { label: 'forEach', kind: monaco.languages.CompletionItemKind.Function, insertText: '.forEach(($1) => {\n\t$2\n});', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'ForEach method' },
                { label: 'map', kind: monaco.languages.CompletionItemKind.Function, insertText: '.map(($1) => {\n\treturn $2;\n});', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Map method' },
                { label: 'filter', kind: monaco.languages.CompletionItemKind.Function, insertText: '.filter(($1) => {\n\treturn $2;\n});', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'Filter method' }
            ];

            return {
                suggestions: [...jsFunctions.map(fn => ({ ...fn, range })), ...jsKeywords.map(kw => ({ ...kw, range }))]
            };
        },
        triggerCharacters: ['.', '(', ' ', '=']
    });
}

// SYSTEM ZMIANY MOTYWU (CYBER-ORANGE / CYBER-LIGHT / DRAGAN)
window.toggleTheme = function () {
    const root = document.documentElement;
    const btn = document.getElementById('theme-toggle');

    // Przełączanie między trzema motywami: cyber-orange -> cyber-light -> dragan -> cyber-orange
    if (currentTheme === 'cyber-orange') {
        // Switch to Light
        root.setAttribute('data-theme', 'light');
        currentTheme = 'cyber-light';
        btn.innerHTML = '<i class="fas fa-palette btn-icon"></i> THEME: LIGHT';
        monaco.editor.setTheme('cyber-light');
    } else if (currentTheme === 'cyber-light') {
        // Switch to Dragan
        root.removeAttribute('data-theme');
        currentTheme = 'dragan';
        btn.innerHTML = '<i class="fas fa-palette btn-icon"></i> THEME: DRAGAN';
        monaco.editor.setTheme('dragan');
    } else {
        // Switch to Cyber Orange (dark)
        root.removeAttribute('data-theme');
        currentTheme = 'cyber-orange';
        btn.innerHTML = '<i class="fas fa-palette btn-icon"></i> THEME: DARK';
        monaco.editor.setTheme('cyber-orange');
    }

    // Zapisz motyw
    saveThemeToStorage();
};

// SYSTEM ZARZĄDZANIA KARTAMI
window.switchTab = function (type) {
    if (!editorInstance) return;

    // Zapisz aktualny stan UI
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.file-item').forEach(f => f.classList.remove('active'));

    // Aktywuj nowe elementy
    document.getElementById(`tab-${type}`).classList.add('active');
    // Proste mapowanie dla sidebar (indeksy: 0=html, 1=css, 2=js)
    const index = type === 'html' ? 0 : type === 'css' ? 1 : 2;
    document.querySelectorAll('.file-item')[index].classList.add('active');

    // Przełącz model edytora
    editorInstance.setModel(models[type]);
    currentTab = type;

    // Aktualizuj status bar
    const langIcons = {
        'html': '<i class="fas fa-globe"></i>',
        'css': '<i class="fas fa-paint-brush"></i>',
        'js': '<i class="fas fa-bolt"></i>',
        'javascript': '<i class="fas fa-bolt"></i>'
    };
    const langIcon = langIcons[type.toLowerCase()] || '<i class="fas fa-file"></i>';
    document.getElementById('current-lang').innerHTML = `${langIcon} LANG: ${type.toUpperCase()}`;

    // Zapisz aktualną kartę
    saveCurrentTabToStorage();
};

// RENDEROWANIE PREVIEW
window.runPreview = function () {
    const previewContainer = document.getElementById('preview-container');
    const frame = document.getElementById('preview-frame');
    const editorWrapper = document.querySelector('.editor-wrapper');

    // Sprawdź czy modele są zainicjalizowane
    if (!models.html || !models.css || !models.js) {
        console.error('Modele edytora nie są jeszcze zainicjalizowane!');
        alert('Edytor jeszcze się ładuje. Poczekaj chwilę i spróbuj ponownie.');
        return;
    }

    // Sprawdź czy frame istnieje
    if (!frame) {
        console.error('Preview frame not found!');
        return;
    }

    // Jeśli jesteśmy w widoku editor-only, przełącz na split
    if (currentLayout === 'editor-only') {
        currentLayout = 'split';
        editorWrapper.classList.remove('view-editor-only');
        editorWrapper.classList.add('view-split');
        const layoutBtn = document.getElementById('layout-btn');
        if (layoutBtn) layoutBtn.innerHTML = '<i class="fas fa-columns btn-icon"></i> LAYOUT: SPLIT';

        // Reset inline styles aby przywrócić domyślny 50/50 split
        const editorSection = document.querySelector('.editor-section');
        if (editorSection) {
            editorSection.style.width = '';
        }
        if (previewContainer) {
            previewContainer.style.width = '';
        }

        try {
            localStorage.setItem('monaco_editor_layout', currentLayout);
        } catch (e) { }
    }

    // Pobierz kod z modeli
    let html = '';
    let css = '';
    let js = '';

    try {
        html = models.html.getValue() || '';
        css = models.css.getValue() || '';
        js = models.js.getValue() || '';
    } catch (e) {
        console.error('Błąd pobierania kodu z modeli:', e);
        return;
    }

    // Usuń referencje do nieistniejących plików (tylko monaco-styles.js)
    let cleanHtml = html.replace(/<script[^>]*src=["']?[^"']*monaco-styles\.js[^"']*["']?[^>]*><\/script>/gi, '');
    cleanHtml = cleanHtml.replace(/<link[^>]*href=["']?[^"']*monaco-styles\.js[^"']*["']?[^>]*>/gi, '');

    // Funkcja do escapowania tagów </script> w JS (aby nie zamknęły przedwcześnie tagu script)
    const escapeScriptTags = (str) => {
        if (!str) return '';
        return String(str)
            .replace(/<\/script>/gi, '<\\/script>')
            .replace(/<\/SCRIPT>/gi, '<\\/SCRIPT>');
    };

    // Escapuj tylko tagi script w JS
    const escapedJs = escapeScriptTags(js);

    // Buduj HTML używając Array.join() aby uniknąć problemów z escapowaniem
    const htmlParts = [
        '<!DOCTYPE html>',
        '<html lang="pl">',
        '<head>',
        '    <meta charset="UTF-8">',
        '    <meta name="viewport" content="width=device-width, initial-scale=1.0">',
        '    <style>',
        '        * {',
        '            box-sizing: border-box;',
        '        }',
        '        body {',
        '            margin: 0;',
        '            padding: 20px;',
        '            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;',
        '        }',
        css,
        '    </style>',
        '</head>',
        '<body>',
        cleanHtml,
        '    <script>',
        '        (function() {',
        '            "use strict";',
        '            try {',
        escapedJs,
        '            } catch (error) {',
        '                console.error("Preview Error:", error);',
        '                console.error("Error stack:", error.stack);',
        '            }',
        '        })();',
        '    </script>',
        '</body>',
        '</html>'
    ];

    const source = htmlParts.join('\n');

    console.log('Generating preview...', { htmlLength: html.length, cssLength: css.length, jsLength: js.length });

    // Ustaw opacity na 0 podczas ładowania
    frame.style.opacity = '0';
    frame.style.display = 'block';

    // Wyczyść poprzednią zawartość
    frame.src = 'about:blank';

    // Użyj Blob URL bezpośrednio - to jest bezpieczniejsze niż srcdoc
    try {
        const blob = new Blob([source], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);

        // Wyczyść poprzedni URL jeśli istnieje
        if (frame._prevBlobUrl) {
            URL.revokeObjectURL(frame._prevBlobUrl);
        }
        frame._prevBlobUrl = url;

        frame.src = url;
        console.log('Using blob URL for preview');
    } catch (blobError) {
        console.error('Error creating blob URL:', blobError);
        // Fallback: spróbuj srcdoc
        try {
            frame.src = 'about:blank';
            setTimeout(() => {
                frame.srcdoc = source;
                console.log('Fallback: using srcdoc');
            }, 50);
        } catch (e) {
            console.error('Error setting srcdoc:', e);
            frame.style.opacity = '0.5';
            frame.style.background = '#f0f0f0';
            frame.style.display = 'flex';
            frame.style.alignItems = 'center';
            frame.style.justifyContent = 'center';
            frame.innerHTML = '<div style="color: red; font-family: monospace;">Błąd ładowania preview</div>';
        }
    }

    // Przywróć opacity po załadowaniu
    frame.onload = function () {
        console.log('Preview frame loaded');
        frame.style.opacity = '1';
    };

    frame.onerror = function (e) {
        console.error('Preview frame error:', e);
        frame.style.opacity = '0.5';
        frame.style.background = '#f0f0f0';
    };

    // Ustaw stan preview jako uruchomione
    isPreviewRunning = true;

    // Zmień przycisk RUN_BUILD na STOP
    const runBtn = document.querySelector('button[onclick="runPreview()"]');
    if (runBtn) {
        runBtn.innerHTML = '<i class="fas fa-stop btn-icon"></i> STOP';
        runBtn.setAttribute('onclick', 'stopPreview()');
    }

    // Log statusu
    const statusDiv = document.querySelector('.status-indicator span:first-child');
    if (statusDiv) {
        statusDiv.innerHTML = '<i class="fas fa-chart-line"></i> STATUS: <span style="color: var(--highlight)">COMPILING...</span>';
        setTimeout(() => {
            statusDiv.innerHTML = '<i class="fas fa-chart-line"></i> STATUS: <span style="color: #28a745">LIVE</span>';
        }, 500);
    }
};

window.stopPreview = function () {
    const frame = document.getElementById('preview-frame');
    const runBtn = document.querySelector('button[onclick="stopPreview()"]');

    // Zatrzymaj preview - wyczyść iframe
    if (frame) {
        // Wyczyść blob URL jeśli istnieje
        if (frame._prevBlobUrl) {
            URL.revokeObjectURL(frame._prevBlobUrl);
            frame._prevBlobUrl = null;
        }

        // Wyczyść iframe
        frame.src = 'about:blank';
        frame.style.opacity = '0.3';
        frame.style.background = 'var(--bg-color)';
    }

    // Ustaw stan preview jako zatrzymane
    isPreviewRunning = false;

    // Zmień przycisk STOP z powrotem na RUN_BUILD
    if (runBtn) {
        runBtn.innerHTML = '<i class="fas fa-play btn-icon"></i> RUN_BUILD';
        runBtn.setAttribute('onclick', 'runPreview()');
    }

    // Zaktualizuj status
    const statusDiv = document.querySelector('.status-indicator span:first-child');
    if (statusDiv) {
        statusDiv.innerHTML = '<i class="fas fa-chart-line"></i> STATUS: <span style="color: var(--text-muted)">STOPPED</span>';
    }
};

window.closePreview = function () {
    const editorWrapper = document.querySelector('.editor-wrapper');
    const btn = document.getElementById('layout-btn');

    // Zatrzymaj preview jeśli jest uruchomione
    if (isPreviewRunning) {
        stopPreview();
    }

    // Przełącz na widok editor-only
    currentLayout = 'editor-only';
    editorWrapper.classList.remove('view-split', 'view-preview-only');
    editorWrapper.classList.add('view-editor-only');

    if (btn) btn.innerHTML = '<i class="fas fa-code btn-icon"></i> LAYOUT: EDITOR';

    try {
        localStorage.setItem('monaco_editor_layout', currentLayout);
    } catch (e) {
        console.error('Błąd zapisywania layoutu:', e);
    }

    // Wymuś przeliczenie layoutu edytora
    if (editorInstance) {
        setTimeout(() => {
            editorInstance.layout();
            // Upewnij się, że wordWrap pozostaje wyłączone
            editorInstance.updateOptions({ wordWrap: 'off' });
        }, 100);
    }
};

window.toggleLayout = function () {
    const editorWrapper = document.querySelector('.editor-wrapper');
    const btn = document.getElementById('layout-btn');
    const editorSection = document.querySelector('.editor-section');
    const previewContainer = document.getElementById('preview-container');

    // Usuń wszystkie klasy widoków
    editorWrapper.classList.remove('view-editor-only', 'view-split', 'view-preview-only');

    // Przełączanie między 3 widokami: editor-only -> split -> preview-only -> editor-only
    if (currentLayout === 'editor-only') {
        currentLayout = 'split';
        editorWrapper.classList.add('view-split');
        btn.innerHTML = '<i class="fas fa-columns btn-icon"></i> LAYOUT: SPLIT';

        // Reset inline styles aby przywrócić domyślny 50/50 split
        if (editorSection) {
            editorSection.style.width = '';
        }
        if (previewContainer) {
            previewContainer.style.width = '';
        }
    } else if (currentLayout === 'split') {
        currentLayout = 'preview-only';
        editorWrapper.classList.add('view-preview-only');
        btn.innerHTML = '<i class="fas fa-eye btn-icon"></i> LAYOUT: PREVIEW';
    } else {
        currentLayout = 'editor-only';
        editorWrapper.classList.add('view-editor-only');
        btn.innerHTML = '<i class="fas fa-code btn-icon"></i> LAYOUT: EDITOR';
    }

    // Zapisz layout
    try {
        localStorage.setItem('monaco_editor_layout', currentLayout);
    } catch (e) {
        console.error('Błąd zapisywania layoutu:', e);
    }

    // Wymuś przeliczenie layoutu edytora
    if (editorInstance) {
        setTimeout(() => {
            editorInstance.layout();
            // Upewnij się, że wordWrap pozostaje wyłączone
            editorInstance.updateOptions({ wordWrap: 'off' });
        }, 100);
    }
};

// POPRAWIONE PRZEŁĄCZANIE SIDEBARA
window.toggleSidebar = function () {
    const sidebar = document.getElementById('sidebar');
    const btn = document.getElementById('sidebar-toggle');

    // Sprawdź czy ukryty (style.display może być puste na starcie, co oznacza widoczny przez CSS)
    const isHidden = sidebar.style.display === 'none';

    if (isHidden) {
        sidebar.style.display = 'flex';
        btn.classList.add('active');
    } else {
        sidebar.style.display = 'none';
        btn.classList.remove('active');
    }

    // Wymuś przeliczenie layoutu edytora po zmianie rozmiaru kontenera
    if (editorInstance) {
        // Małe opóźnienie dla płynności animacji jeśli by była, tutaj immediate
        setTimeout(() => {
            editorInstance.layout();
            // Upewnij się, że wordWrap pozostaje wyłączone
            editorInstance.updateOptions({ wordWrap: 'off' });
        }, 50);
    }
};

window.toggleLayout = function () {
    const editorWrapper = document.querySelector('.editor-wrapper');
    const btn = document.getElementById('layout-btn');
    const editorSection = document.querySelector('.editor-section');
    const previewContainer = document.getElementById('preview-container');

    // Usuń wszystkie klasy widoków
    editorWrapper.classList.remove('view-editor-only', 'view-split', 'view-preview-only');

    // Przełączanie między 3 widokami: editor-only -> split -> preview-only -> editor-only
    if (currentLayout === 'editor-only') {
        currentLayout = 'split';
        editorWrapper.classList.add('view-split');
        btn.innerHTML = '<i class="fas fa-columns btn-icon"></i> LAYOUT: SPLIT';

        // Reset inline styles aby przywrócić domyślny 50/50 split
        if (editorSection) {
            editorSection.style.width = '';
        }
        if (previewContainer) {
            previewContainer.style.width = '';
        }
    } else if (currentLayout === 'split') {
        currentLayout = 'preview-only';
        editorWrapper.classList.add('view-preview-only');
        btn.innerHTML = '<i class="fas fa-eye btn-icon"></i> LAYOUT: PREVIEW';
    } else {
        currentLayout = 'editor-only';
        editorWrapper.classList.add('view-editor-only');
        btn.innerHTML = '<i class="fas fa-code btn-icon"></i> LAYOUT: EDITOR';
    }

    // Zapisz layout
    try {
        localStorage.setItem('monaco_editor_layout', currentLayout);
    } catch (e) {
        console.error('Błąd zapisywania layoutu:', e);
    }

    // Wymuś przeliczenie layoutu edytora
    if (editorInstance) {
        setTimeout(() => {
            editorInstance.layout();
            // Upewnij się, że wordWrap pozostaje wyłączone
            editorInstance.updateOptions({ wordWrap: 'off' });
        }, 100);
    }
};

// SYSTEM MENU KONTEKSTOWEGO Z USTAWIENIAMI
let lastMenuPosition = { x: 0, y: 0 };

function initContextMenu() {
    const editorContainer = document.getElementById('editor-container');
    const contextMenu = document.createElement('div');
    contextMenu.id = 'editor-context-menu';
    contextMenu.className = 'context-menu';
    document.body.appendChild(contextMenu);

    // Obsługa kliknięcia prawym przyciskiem
    editorContainer.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        lastMenuPosition = { x: e.clientX, y: e.clientY };
        showContextMenu(e.clientX, e.clientY);
    });

    // Zamknij menu przy kliknięciu gdzie indziej
    document.addEventListener('click', function (e) {
        if (!contextMenu.contains(e.target) && e.target !== editorContainer) {
            hideContextMenu();
        }
    });

    // Zamknij menu przy ESC
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            hideContextMenu();
        }
    });
}

function showContextMenu(x, y) {
    const menu = document.getElementById('editor-context-menu');
    menu.innerHTML = buildMenuHTML();
    menu.style.display = 'block';
    menu.style.left = x + 'px';
    menu.style.top = y + 'px';

    // Upewnij się, że menu nie wyjdzie poza ekran
    setTimeout(() => {
        const rect = menu.getBoundingClientRect();
        if (rect.right > window.innerWidth) {
            menu.style.left = (window.innerWidth - rect.width - 10) + 'px';
        }
        if (rect.bottom > window.innerHeight) {
            menu.style.top = (window.innerHeight - rect.height - 10) + 'px';
        }
    }, 0);
}

function hideContextMenu() {
    const menu = document.getElementById('editor-context-menu');
    if (menu) menu.style.display = 'none';
}

function buildMenuHTML() {
    return `
        <div class="menu-section">
            <div class="menu-title">EDITOR SETTINGS</div>
            
            <div class="menu-group">
                <div class="menu-label">FONT SIZE</div>
                <div class="menu-control">
                    <input type="range" id="fontSizeSlider" min="8" max="32" value="${editorSettings.fontSize}" 
                           oninput="updateFontSize(this.value)">
                    <span class="menu-value">${editorSettings.fontSize}px</span>
                </div>
            </div>

            <div class="menu-group">
                <div class="menu-label">LINE HEIGHT</div>
                <div class="menu-control">
                    <input type="range" id="lineHeightSlider" min="12" max="48" value="${editorSettings.lineHeight}" 
                           oninput="updateLineHeight(this.value)">
                    <span class="menu-value">${editorSettings.lineHeight}px</span>
                </div>
            </div>

            <div class="menu-group">
                <div class="menu-label">TAB SIZE</div>
                <div class="menu-control">
                    <input type="range" id="tabSizeSlider" min="2" max="8" value="${editorSettings.tabSize}" 
                           oninput="updateTabSize(this.value)">
                    <span class="menu-value">${editorSettings.tabSize}</span>
                </div>
            </div>

            <div class="menu-divider"></div>

            <div class="menu-item" onclick="toggleSetting('minimap')">
                <span>MINIMAP</span>
                <span class="menu-check">${editorSettings.minimap ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('wordWrap')">
                <span>WORD WRAP</span>
                <span class="menu-check">${editorSettings.wordWrap !== 'off' ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('roundedSelection')">
                <span>ROUNDED SELECTION</span>
                <span class="menu-check">${editorSettings.roundedSelection ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('scrollBeyondLastLine')">
                <span>SCROLL BEYOND LAST LINE</span>
                <span class="menu-check">${editorSettings.scrollBeyondLastLine ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('renderIndentGuides')">
                <span>INDENT GUIDES</span>
                <span class="menu-check">${editorSettings.renderIndentGuides ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('formatOnPaste')">
                <span>FORMAT ON PASTE</span>
                <span class="menu-check">${editorSettings.formatOnPaste ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('formatOnType')">
                <span>FORMAT ON TYPE</span>
                <span class="menu-check">${editorSettings.formatOnType ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('quickSuggestions')">
                <span>QUICK SUGGESTIONS</span>
                <span class="menu-check">${editorSettings.quickSuggestions ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('occurrencesHighlight')">
                <span>OCCURRENCES HIGHLIGHT</span>
                <span class="menu-check">${editorSettings.occurrencesHighlight ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('selectionHighlight')">
                <span>SELECTION HIGHLIGHT</span>
                <span class="menu-check">${editorSettings.selectionHighlight ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('codeLens')">
                <span>CODE LENS</span>
                <span class="menu-check">${editorSettings.codeLens ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('links')">
                <span>LINKS</span>
                <span class="menu-check">${editorSettings.links ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('mouseWheelZoom')">
                <span>MOUSE WHEEL ZOOM</span>
                <span class="menu-check">${editorSettings.mouseWheelZoom ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('dragAndDrop')">
                <span>DRAG AND DROP</span>
                <span class="menu-check">${editorSettings.dragAndDrop ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('smoothScrolling')">
                <span>SMOOTH SCROLLING</span>
                <span class="menu-check">${editorSettings.smoothScrolling ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('folding')">
                <span>CODE FOLDING</span>
                <span class="menu-check">${editorSettings.folding ? '✓' : ''}</span>
            </div>

            <div class="menu-item" onclick="toggleSetting('colorDecorators')">
                <span>COLOR DECORATORS</span>
                <span class="menu-check">${editorSettings.colorDecorators ? '✓' : ''}</span>
            </div>

            <div class="menu-divider"></div>

            <div class="menu-group">
                <div class="menu-label">CURSOR STYLE</div>
                <select class="menu-select" onchange="updateCursorStyle(this.value)">
                    <option value="line" ${editorSettings.cursorStyle === 'line' ? 'selected' : ''}>LINE</option>
                    <option value="block" ${editorSettings.cursorStyle === 'block' ? 'selected' : ''}>BLOCK</option>
                    <option value="underline" ${editorSettings.cursorStyle === 'underline' ? 'selected' : ''}>UNDERLINE</option>
                    <option value="line-thin" ${editorSettings.cursorStyle === 'line-thin' ? 'selected' : ''}>LINE THIN</option>
                    <option value="block-outline" ${editorSettings.cursorStyle === 'block-outline' ? 'selected' : ''}>BLOCK OUTLINE</option>
                    <option value="underline-thin" ${editorSettings.cursorStyle === 'underline-thin' ? 'selected' : ''}>UNDERLINE THIN</option>
                </select>
            </div>

            <div class="menu-group">
                <div class="menu-label">CURSOR BLINKING</div>
                <select class="menu-select" onchange="updateCursorBlinking(this.value)">
                    <option value="blink" ${editorSettings.cursorBlinking === 'blink' ? 'selected' : ''}>BLINK</option>
                    <option value="smooth" ${editorSettings.cursorBlinking === 'smooth' ? 'selected' : ''}>SMOOTH</option>
                    <option value="phase" ${editorSettings.cursorBlinking === 'phase' ? 'selected' : ''}>PHASE</option>
                    <option value="expand" ${editorSettings.cursorBlinking === 'expand' ? 'selected' : ''}>EXPAND</option>
                    <option value="solid" ${editorSettings.cursorBlinking === 'solid' ? 'selected' : ''}>SOLID</option>
                </select>
            </div>

            <div class="menu-group">
                <div class="menu-label">RENDER WHITESPACE</div>
                <select class="menu-select" onchange="updateRenderWhitespace(this.value)">
                    <option value="none" ${editorSettings.renderWhitespace === 'none' ? 'selected' : ''}>NONE</option>
                    <option value="boundary" ${editorSettings.renderWhitespace === 'boundary' ? 'selected' : ''}>BOUNDARY</option>
                    <option value="selection" ${editorSettings.renderWhitespace === 'selection' ? 'selected' : ''}>SELECTION</option>
                    <option value="trailing" ${editorSettings.renderWhitespace === 'trailing' ? 'selected' : ''}>TRAILING</option>
                    <option value="all" ${editorSettings.renderWhitespace === 'all' ? 'selected' : ''}>ALL</option>
                </select>
            </div>

            <div class="menu-group">
                <div class="menu-label">AUTO CLOSING BRACKETS</div>
                <select class="menu-select" onchange="updateAutoClosingBrackets(this.value)">
                    <option value="always" ${editorSettings.autoClosingBrackets === 'always' ? 'selected' : ''}>ALWAYS</option>
                    <option value="languageDefined" ${editorSettings.autoClosingBrackets === 'languageDefined' ? 'selected' : ''}>LANGUAGE DEFINED</option>
                    <option value="beforeWhitespace" ${editorSettings.autoClosingBrackets === 'beforeWhitespace' ? 'selected' : ''}>BEFORE WHITESPACE</option>
                    <option value="never" ${editorSettings.autoClosingBrackets === 'never' ? 'selected' : ''}>NEVER</option>
                </select>
            </div>

            <div class="menu-group">
                <div class="menu-label">AUTO CLOSING QUOTES</div>
                <select class="menu-select" onchange="updateAutoClosingQuotes(this.value)">
                    <option value="always" ${editorSettings.autoClosingQuotes === 'always' ? 'selected' : ''}>ALWAYS</option>
                    <option value="languageDefined" ${editorSettings.autoClosingQuotes === 'languageDefined' ? 'selected' : ''}>LANGUAGE DEFINED</option>
                    <option value="beforeWhitespace" ${editorSettings.autoClosingQuotes === 'beforeWhitespace' ? 'selected' : ''}>BEFORE WHITESPACE</option>
                    <option value="never" ${editorSettings.autoClosingQuotes === 'never' ? 'selected' : ''}>NEVER</option>
                </select>
            </div>

            <div class="menu-group">
                <div class="menu-label">MATCH BRACKETS</div>
                <select class="menu-select" onchange="updateMatchBrackets(this.value)">
                    <option value="always" ${editorSettings.matchBrackets === 'always' ? 'selected' : ''}>ALWAYS</option>
                    <option value="near" ${editorSettings.matchBrackets === 'near' ? 'selected' : ''}>NEAR</option>
                    <option value="never" ${editorSettings.matchBrackets === 'never' ? 'selected' : ''}>NEVER</option>
                </select>
            </div>

            <div class="menu-group">
                <div class="menu-label">MULTI CURSOR MODIFIER</div>
                <select class="menu-select" onchange="updateMultiCursorModifier(this.value)">
                    <option value="ctrlCmd" ${editorSettings.multiCursorModifier === 'ctrlCmd' ? 'selected' : ''}>CTRL/CMD</option>
                    <option value="alt" ${editorSettings.multiCursorModifier === 'alt' ? 'selected' : ''}>ALT</option>
                </select>
            </div>

            <div class="menu-divider"></div>

            <div class="menu-item" onclick="formatDocument()">
                <span>FORMAT DOCUMENT</span>
            </div>

            <div class="menu-item" onclick="resetSettings()">
                <span>RESET TO DEFAULTS</span>
            </div>
        </div>
    `;
}

// FUNKCJE AKTUALIZACJI USTAWIEN
window.updateFontSize = function (value) {
    editorSettings.fontSize = parseInt(value);
    if (editorInstance) {
        editorInstance.updateOptions({ fontSize: editorSettings.fontSize });
    }
    const valueElement = document.querySelector('#fontSizeSlider');
    if (valueElement) {
        valueElement.nextElementSibling.textContent = value + 'px';
    }
    saveSettingsToStorage();
};

window.updateLineHeight = function (value) {
    editorSettings.lineHeight = parseInt(value);
    if (editorInstance) {
        editorInstance.updateOptions({ lineHeight: editorSettings.lineHeight });
    }
    const valueElement = document.querySelector('#lineHeightSlider');
    if (valueElement) {
        valueElement.nextElementSibling.textContent = value + 'px';
    }
    saveSettingsToStorage();
};

window.updateTabSize = function (value) {
    editorSettings.tabSize = parseInt(value);
    if (editorInstance) {
        editorInstance.updateOptions({ tabSize: editorSettings.tabSize });
    }
    const valueElement = document.querySelector('#tabSizeSlider');
    if (valueElement) {
        valueElement.nextElementSibling.textContent = value;
    }
    saveSettingsToStorage();
};

window.toggleSetting = function (setting) {
    if (setting === 'wordWrap') {
        editorSettings[setting] = editorSettings[setting] === 'off' ? 'on' : 'off';
    } else {
        editorSettings[setting] = !editorSettings[setting];
    }

    if (editorInstance) {
        const updateObj = {};
        if (setting === 'minimap') {
            updateObj.minimap = { enabled: editorSettings[setting] };
        } else if (setting === 'wordWrap') {
            updateObj.wordWrap = editorSettings[setting];
        } else {
            updateObj[setting] = editorSettings[setting];
        }
        editorInstance.updateOptions(updateObj);
    }

    // Zapisz ustawienia
    saveSettingsToStorage();

    // Pobierz pozycję menu z ostatniego zdarzenia
    const menu = document.getElementById('editor-context-menu');
    if (menu && menu.style.display !== 'none') {
        const rect = menu.getBoundingClientRect();
        hideContextMenu();
        setTimeout(() => showContextMenu(rect.left, rect.top), 10);
    } else if (lastMenuPosition.x && lastMenuPosition.y) {
        hideContextMenu();
        setTimeout(() => showContextMenu(lastMenuPosition.x, lastMenuPosition.y), 10);
    } else {
        hideContextMenu();
    }
};

window.updateCursorStyle = function (value) {
    editorSettings.cursorStyle = value;
    if (editorInstance) {
        editorInstance.updateOptions({ cursorStyle: value });
    }
    saveSettingsToStorage();
};

window.updateCursorBlinking = function (value) {
    editorSettings.cursorBlinking = value;
    if (editorInstance) {
        editorInstance.updateOptions({ cursorBlinking: value });
    }
    saveSettingsToStorage();
};

window.updateRenderWhitespace = function (value) {
    editorSettings.renderWhitespace = value;
    if (editorInstance) {
        editorInstance.updateOptions({ renderWhitespace: value });
    }
    saveSettingsToStorage();
};

window.updateAutoClosingBrackets = function (value) {
    editorSettings.autoClosingBrackets = value;
    if (editorInstance) {
        editorInstance.updateOptions({ autoClosingBrackets: value });
    }
    saveSettingsToStorage();
};

window.updateAutoClosingQuotes = function (value) {
    editorSettings.autoClosingQuotes = value;
    if (editorInstance) {
        editorInstance.updateOptions({ autoClosingQuotes: value });
    }
    saveSettingsToStorage();
};

window.updateMatchBrackets = function (value) {
    editorSettings.matchBrackets = value;
    if (editorInstance) {
        editorInstance.updateOptions({ matchBrackets: value });
    }
    saveSettingsToStorage();
};

window.updateMultiCursorModifier = function (value) {
    editorSettings.multiCursorModifier = value;
    if (editorInstance) {
        editorInstance.updateOptions({ multiCursorModifier: value });
    }
    saveSettingsToStorage();
};

window.formatDocument = function () {
    if (editorInstance) {
        editorInstance.getAction('editor.action.formatDocument').run();
    }
    hideContextMenu();
};

window.resetSettings = function () {
    if (confirm('Reset all editor settings to defaults?')) {
        editorSettings = {
            fontSize: 14,
            lineHeight: 24,
            minimap: false,
            cursorStyle: 'block',
            cursorBlinking: 'phase',
            roundedSelection: false,
            scrollBeyondLastLine: false,
            wordWrap: 'off',
            fontFamily: '"JetBrains Mono", monospace',
            tabSize: 4,
            insertSpaces: true,
            renderWhitespace: 'none',
            renderLineHighlight: 'all',
            renderIndentGuides: true,
            formatOnPaste: false,
            formatOnType: false,
            suggestOnTriggerCharacters: true,
            acceptSuggestionOnEnter: 'on',
            quickSuggestions: true,
            autoClosingBrackets: 'always',
            autoClosingQuotes: 'always',
            autoIndent: 'full',
            bracketPairColorization: { enabled: true, independentColorPoolPerBracketType: true },
            colorDecorators: true,
            folding: true,
            showFoldingControls: 'always',
            matchBrackets: 'always',
            occurrencesHighlight: true,
            selectionHighlight: true,
            codeLens: false,
            links: true,
            mouseWheelZoom: false,
            multiCursorModifier: 'alt',
            dragAndDrop: true,
            emptySelectionClipboard: true,
            copyWithSyntaxHighlighting: true,
            smoothScrolling: false,
            cursorSmoothCaretAnimation: 'off',
            cursorSurroundingLines: 0,
            cursorSurroundingLinesStyle: 'default',
            stickyScroll: { enabled: false },
            guides: {
                bracketPairs: false,
                indentation: true,
                highlightActiveIndentation: false
            }
        };

        if (editorInstance) {
            editorInstance.updateOptions(editorSettings);
        }
        hideContextMenu();
    }
};

// SYSTEM PANELU USTAWIEN W SIDEBARZE
window.toggleSettingsPanel = function () {
    const content = document.getElementById('settings-content');
    const toggle = document.getElementById('settings-toggle');

    if (content.style.display === 'none' || !content.style.display) {
        content.style.display = 'block';
        toggle.innerHTML = '<i class="fas fa-chevron-up"></i>';
    } else {
        content.style.display = 'none';
        toggle.innerHTML = '<i class="fas fa-chevron-down"></i>';
    }
};

// Funkcje aktualizacji ustawień z panelu
window.toggleSettingFromPanel = function (setting, value) {
    if (setting === 'wordWrap') {
        editorSettings[setting] = value ? 'on' : 'off';
    } else {
        editorSettings[setting] = value;
    }

    if (editorInstance) {
        const updateObj = {};
        if (setting === 'minimap') {
            updateObj.minimap = { enabled: value };
        } else if (setting === 'wordWrap') {
            updateObj.wordWrap = editorSettings[setting];
        } else {
            updateObj[setting] = editorSettings[setting];
        }
        editorInstance.updateOptions(updateObj);
    }

    // Zapisz ustawienia
    saveSettingsToStorage();
};

window.updateFontSizeFromPanel = function (value) {
    editorSettings.fontSize = parseInt(value);
    if (editorInstance) {
        editorInstance.updateOptions({ fontSize: editorSettings.fontSize });
    }
    document.getElementById('fontSize-value').textContent = value + 'px';
    saveSettingsToStorage();
};

window.updateLineHeightFromPanel = function (value) {
    editorSettings.lineHeight = parseInt(value);
    if (editorInstance) {
        editorInstance.updateOptions({ lineHeight: editorSettings.lineHeight });
    }
    document.getElementById('lineHeight-value').textContent = value + 'px';
    saveSettingsToStorage();
};

window.updateTabSizeFromPanel = function (value) {
    editorSettings.tabSize = parseInt(value);
    if (editorInstance) {
        editorInstance.updateOptions({ tabSize: editorSettings.tabSize });
    }
    document.getElementById('tabSize-value').textContent = value;
    saveSettingsToStorage();
};

window.updateCursorStyleFromPanel = function (value) {
    editorSettings.cursorStyle = value;
    if (editorInstance) {
        editorInstance.updateOptions({ cursorStyle: value });
    }
    saveSettingsToStorage();
};

window.updateCursorBlinkingFromPanel = function (value) {
    editorSettings.cursorBlinking = value;
    if (editorInstance) {
        editorInstance.updateOptions({ cursorBlinking: value });
    }
    saveSettingsToStorage();
};

// Funkcja synchronizacji checkboxów z ustawieniami przy inicjalizacji
function syncSettingsPanel() {
    // Synchronizuj checkboxy
    document.getElementById('setting-minimap').checked = editorSettings.minimap;
    document.getElementById('setting-wordWrap').checked = editorSettings.wordWrap !== 'off';
    document.getElementById('setting-roundedSelection').checked = editorSettings.roundedSelection;
    document.getElementById('setting-scrollBeyondLastLine').checked = editorSettings.scrollBeyondLastLine;
    document.getElementById('setting-renderIndentGuides').checked = editorSettings.renderIndentGuides;
    document.getElementById('setting-formatOnPaste').checked = editorSettings.formatOnPaste;
    document.getElementById('setting-formatOnType').checked = editorSettings.formatOnType;
    document.getElementById('setting-quickSuggestions').checked = editorSettings.quickSuggestions;
    document.getElementById('setting-occurrencesHighlight').checked = editorSettings.occurrencesHighlight;
    document.getElementById('setting-selectionHighlight').checked = editorSettings.selectionHighlight;
    document.getElementById('setting-folding').checked = editorSettings.folding;
    document.getElementById('setting-colorDecorators').checked = editorSettings.colorDecorators;
    document.getElementById('setting-mouseWheelZoom').checked = editorSettings.mouseWheelZoom;
    document.getElementById('setting-smoothScrolling').checked = editorSettings.smoothScrolling;

    // Synchronizuj suwaki
    document.getElementById('setting-fontSize').value = editorSettings.fontSize;
    document.getElementById('fontSize-value').textContent = editorSettings.fontSize + 'px';
    document.getElementById('setting-lineHeight').value = editorSettings.lineHeight;
    document.getElementById('lineHeight-value').textContent = editorSettings.lineHeight + 'px';
    document.getElementById('setting-tabSize').value = editorSettings.tabSize;
    document.getElementById('tabSize-value').textContent = editorSettings.tabSize;

    // Synchronizuj selecty
    document.getElementById('setting-cursorStyle').value = editorSettings.cursorStyle;
    document.getElementById('setting-cursorBlinking').value = editorSettings.cursorBlinking;
}

// --- SYSTEM PROJEKTÓW Z GITHUB ---
let projects = [];
let projectsLoaded = false;

// URL SANITIZER (Naprawa linków)
function sanitizeUrl(url) {
    try {
        if (!url) return '';
        const u = new URL(url);

        // 1. Konwersja GitHub Blob -> Raw
        if (u.hostname === 'github.com' && u.pathname.includes('/blob/')) {
            u.hostname = 'raw.githubusercontent.com';
            u.pathname = u.pathname.replace('/blob/', '/');
        }

        // 2. Obsługa Gist (Naprawa błędu CORS)
        if (u.hostname === 'gist.github.com') {
            u.hostname = 'gist.githubusercontent.com';
        }

        return u.toString();
    } catch (e) {
        return url;
    }
}

// Konfiguracja URL
const GITHUB_USER = 'skokivPr';
const GITHUB_REPO = 'json-lista';
const GITHUB_FILE = 'html.json';

const URL_MAIN = `https://raw.githubusercontent.com/${GITHUB_USER}/${GITHUB_REPO}/main/${GITHUB_FILE}`;
const URL_MASTER = `https://raw.githubusercontent.com/${GITHUB_USER}/${GITHUB_REPO}/master/${GITHUB_FILE}`;

// Toggle panelu projektów
window.toggleProjectsPanel = function () {
    const content = document.getElementById('projects-content');
    const toggle = document.getElementById('projects-toggle');

    if (content.style.display === 'none' || !content.style.display) {
        content.style.display = 'block';
        toggle.innerHTML = '<i class="fas fa-chevron-up"></i>';

        // Załaduj projekty jeśli jeszcze nie załadowane
        if (!projectsLoaded) {
            loadProjects();
        }
    } else {
        content.style.display = 'none';
        toggle.innerHTML = '<i class="fas fa-chevron-down"></i>';
    }
};

// Ładowanie projektów
function loadProjects() {
    const loader = document.getElementById('projects-loader');
    const list = document.getElementById('projects-list');
    const error = document.getElementById('projects-error');

    loader.style.display = 'block';
    list.style.display = 'none';
    error.style.display = 'none';

    console.log(`Próba pobrania danych z: ${URL_MAIN}`);

    fetch(URL_MAIN)
        .then(res => {
            if (res.ok) return res.json();

            console.warn(`Błąd pobierania z main (${res.status}). Próba z gałęzi master: ${URL_MASTER}`);
            return fetch(URL_MASTER).then(resMaster => {
                if (!resMaster.ok) {
                    throw new Error(`Nie znaleziono pliku w gałęziach main ani master (Status: ${resMaster.status})`);
                }
                return resMaster.json();
            });
        })
        .then(data => {
            console.log("Dane załadowane pomyślnie:", data);
            projects = Array.isArray(data) ? data : [];
            projectsLoaded = true;
            renderProjects(projects);
        })
        .catch(error => {
            console.error("Krytyczny błąd ładowania:", error);
            loader.style.display = 'none';
            error.style.display = 'block';
            error.innerHTML = `
                <div class="projects-error-content">
                    <span style="color: var(--highlight);">⚠ SYSTEM ERROR</span><br>
                    <span style="font-size: 0.7em; color: var(--text-muted);">${error.message}</span><br><br>
                    <button class="btn-reload" onclick="loadProjects()">RETRY</button>
                </div>
            `;
            projectsLoaded = false;
        });
}

// Renderowanie projektów
function renderProjects(projectsData) {
    const loader = document.getElementById('projects-loader');
    const list = document.getElementById('projects-list');
    const error = document.getElementById('projects-error');

    loader.style.display = 'none';
    error.style.display = 'none';
    list.style.display = 'block';

    if (!projectsData || projectsData.length === 0) {
        list.innerHTML = `
            <div class="projects-empty">
                <span style="color: var(--text-muted);">NO PROJECTS FOUND</span>
            </div>
        `;
        return;
    }

    list.innerHTML = projectsData.map((project, index) => {
        const name = project.name || project.title || `Project ${index + 1}`;
        const description = project.description || project.desc || '';
        const url = project.url || project.link || '';
        const sanitizedUrl = sanitizeUrl(url);
        const escapedUrl = sanitizedUrl.replace(/'/g, "\\'").replace(/"/g, '&quot;');
        const escapedName = name.replace(/"/g, '&quot;').replace(/'/g, "&#39;");
        const escapedDesc = description ? description.replace(/"/g, '&quot;').replace(/'/g, "&#39;") : '';

        return `
            <div class="project-item" data-url="${escapedUrl}" data-index="${index}" onclick="loadProjectFromElement(this)">
                <div class="project-name">${escapedName}</div>
                ${description ? `<div class="project-desc">${escapedDesc}</div>` : ''}
            </div>
        `;
    }).join('');
}

// Ładowanie projektu z elementu
window.loadProjectFromElement = function (element) {
    const url = element.getAttribute('data-url');
    const index = parseInt(element.getAttribute('data-index'));
    if (url) {
        loadProject(url, index);
    }
};

// Ładowanie projektu do edytora
window.loadProject = async function (url, projectIndex) {
    if (!url || !editorInstance) return;

    try {
        // Pokaż loader w status bar
        const statusDiv = document.querySelector('.status-indicator span:first-child');
        statusDiv.innerHTML = 'STATUS: <span style="color: var(--highlight)">LOADING...</span>';

        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const content = await response.text();

        // Określ typ pliku na podstawie rozszerzenia lub URL
        let fileType = 'html';
        if (url.includes('.css')) fileType = 'css';
        else if (url.includes('.js') || url.includes('.javascript')) fileType = 'js';
        else if (url.includes('.json')) fileType = 'json';
        else if (url.includes('.md')) fileType = 'markdown';
        else if (url.includes('.py')) fileType = 'python';
        else if (url.includes('.ts')) fileType = 'typescript';

        // Ustaw zawartość w odpowiednim modelu
        if (fileType === 'html') {
            models.html.setValue(content);
            editorInstance.setModel(models.html);
            switchTab('html');
        } else if (fileType === 'css') {
            models.css.setValue(content);
            editorInstance.setModel(models.css);
            switchTab('css');
        } else if (fileType === 'js' || fileType === 'javascript') {
            models.js.setValue(content);
            editorInstance.setModel(models.js);
            switchTab('js');
        } else {
            // Dla innych typów, utwórz nowy model lub użyj HTML
            models.html.setValue(content);
            editorInstance.setModel(models.html);
            switchTab('html');
        }

        statusDiv.innerHTML = 'STATUS: <span style="color: #28a745">LOADED</span>';

        setTimeout(() => {
            statusDiv.innerHTML = 'STATUS: <span style="color: var(--highlight)">READY</span>';
        }, 2000);

    } catch (error) {
        console.error('Błąd ładowania projektu:', error);
        const statusDiv = document.querySelector('.status-indicator span:first-child');
        statusDiv.innerHTML = 'STATUS: <span style="color: #ef4444">ERROR</span>';

        setTimeout(() => {
            statusDiv.innerHTML = 'STATUS: <span style="color: var(--highlight)">READY</span>';
        }, 2000);
    }
};

// Automatyczne ładowanie projektów przy starcie (opcjonalne)
// loadProjects();