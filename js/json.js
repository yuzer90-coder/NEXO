
const jsonInput = document.querySelector("#jsonInput");
const jsonOutput = document.querySelector("#jsonOutput");

const formatButton = document.querySelector("#formatButton");
const compressButton = document.querySelector("#compressButton");
const clearButton = document.querySelector("#clearButton");
const copyButton = document.querySelector("#copyButton");

const jsonStatus = document.querySelector("#jsonStatus");

// ステータス表示
function showStatus(message, type = "") {
    jsonStatus.textContent = message;
    jsonStatus.className = `json-status ${type}`;
}

// JSON変換
function convertJSON(mode) {
    const input = jsonInput.value.trim();

    if (!input) {
        jsonOutput.value = "";
        showStatus("JSONを入力してください。", "error");
        return;
    }

    try {
        const parsed = JSON.parse(input);

        if (mode === "format") {
            jsonOutput.value = JSON.stringify(parsed, null, 4);
            showStatus("JSONを整形しました！", "success");
        } else {
            jsonOutput.value = JSON.stringify(parsed);
            showStatus("JSONを圧縮しました！", "success");
        }

    } catch (error) {
        jsonOutput.value = "";
        showStatus(`JSONエラー: ${error.message}`, "error");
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
    showStatus("入力と結果をクリアしました。");
});

// コピー
copyButton.addEventListener("click", async () => {
    const output = jsonOutput.value;

    if (!output) {
        showStatus("コピーする結果がありません。", "error");
        return;
    }

    try {
        await navigator.clipboard.writeText(output);
        showStatus("コピーしました！", "success");
    } catch (error) {
        showStatus("コピーに失敗しました。ブラウザの権限を確認してください。", "error");
    }
});
