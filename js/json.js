
const jsonInput = document.querySelector("#jsonInput");
const jsonOutput = document.querySelector("#jsonOutput");

const formatButton = document.querySelector("#formatButton");
const compressButton = document.querySelector("#compressButton");
const clearButton = document.querySelector("#clearButton");
const copyButton = document.querySelector("#copyButton");
const copyInputButton = document.querySelector("#copyInputButton");
const sampleButton = document.querySelector("#sampleButton");
const downloadButton = document.querySelector("#downloadButton");

const jsonStatus = document.querySelector("#jsonStatus");
const inputInfo = document.querySelector("#inputInfo");
const outputInfo = document.querySelector("#outputInfo");

// ステータス表示
function showStatus(message, type = "") {
    jsonStatus.textContent = message;
    jsonStatus.className = `json-status ${type}`;
}

// 文字数・行数表示
function updateInfo() {
    const input = jsonInput.value;
    const output = jsonOutput.value;

    const inputLines = input.length === 0 ? 0 : input.split(/\r\n|\r|\n/).length;
    const outputLines = output.length === 0 ? 0 : output.split(/\r\n|\r|\n/).length;

    inputInfo.textContent =
        `${Array.from(input).length.toLocaleString()}文字 / ${inputLines.toLocaleString()}行`;

    outputInfo.textContent =
        `${Array.from(output).length.toLocaleString()}文字 / ${outputLines.toLocaleString()}行`;
}

// JSON変換
function convertJSON(mode) {
    const input = jsonInput.value.trim();

    if (!input) {
        jsonOutput.value = "";
        updateInfo();
        showStatus("JSONを入力してください。", "error");
        return;
    }

    // 自作パーサーでJSONを検証
    const parser = new JSONParser(input);
    const errors = parser.parse();

    if (errors.length > 0) {
        const error = errors[0];
        const position = error.position;

        const beforeError = input.slice(0, position);
        const line = beforeError.split(/\r\n|\r|\n/).length;
        const lastNewline = Math.max(
            beforeError.lastIndexOf("\n"),
            beforeError.lastIndexOf("\r")
        );
        const column = Array.from(
            beforeError.slice(lastNewline + 1)
        ).length + 1;

        jsonOutput.value = "";
        updateInfo();

        showStatus(
            `JSONエラー: ${error.message}（${line}行 ${column}列）`,
            "error"
        );

        return;
    }

    // 検証成功後に整形・圧縮
    try {
        const parsed = JSON.parse(input);

        if (mode === "format") {
            jsonOutput.value = JSON.stringify(parsed, null, 4);
            showStatus("JSONを整形しました！", "success");
        } else {
            jsonOutput.value = JSON.stringify(parsed);
            showStatus("JSONを圧縮しました！", "success");
        }

        updateInfo();
    } catch (error) {
        jsonOutput.value = "";
        updateInfo();
        showStatus(`変換エラー: ${error.message}`, "error");
    }
}

// 整形
formatButton.addEventListener("click", () => {
    convertJSON("format");
});

// 圧縮
compressButton.addEventListener("click", () => {
    convertJSON("compress");
});

// クリア
clearButton.addEventListener("click", () => {
    jsonInput.value = "";
    jsonOutput.value = "";
    updateInfo();
    showStatus("入力と結果をクリアしました。");
});

// コピー共通処理
async function copyValue(value, message) {
    if (!value) {
        showStatus("コピーする内容がありません。", "error");
        return;
    }

    try {
        await navigator.clipboard.writeText(value);
        showStatus(message, "success");
    } catch (error) {
        showStatus("コピーに失敗しました。ブラウザの権限を確認してください。", "error");
    }
}

// 出力をコピー
copyButton.addEventListener("click", () => {
    copyValue(jsonOutput.value, "変換結果をコピーしました！");
});

// 入力をコピー
copyInputButton.addEventListener("click", () => {
    copyValue(jsonInput.value, "入力JSONをコピーしました！");
});

// サンプルJSON
sampleButton.addEventListener("click", () => {
    jsonInput.value = JSON.stringify({
        name: "NEXO",
        version: 1,
        tools: [
            "文字数カウンター",
            "JSON整形",
            "画像変換"
        ],
        settings: {
            theme: "dark",
            enabled: true
        }
    }, null, 4);

    jsonOutput.value = "";
    updateInfo();
    showStatus("サンプルJSONを入力しました。", "success");
});

// ダウンロード
downloadButton.addEventListener("click", () => {
    if (!jsonOutput.value) {
        showStatus("ダウンロードする結果がありません。", "error");
        return;
    }

    const blob = new Blob(
        [jsonOutput.value],
        { type: "application/json;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "nexo-data.json";
    link.click();

    URL.revokeObjectURL(url);

    showStatus("JSONファイルをダウンロードしました！", "success");
});

// 入力時に情報更新
jsonInput.addEventListener("input", updateInfo);

updateInfo();
