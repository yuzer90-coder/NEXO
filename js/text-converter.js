
const textInput = document.querySelector("#textInput");
const textOutput = document.querySelector("#textOutput");

const convertType = document.querySelector("#convertType");

const convertButton = document.querySelector("#convertButton");
const replaceButton = document.querySelector("#replaceButton");
const clearButton = document.querySelector("#clearButton");
const copyButton = document.querySelector("#copyButton");

const searchText = document.querySelector("#searchText");
const replaceText = document.querySelector("#replaceText");

const textStatus = document.querySelector("#textStatus");

// ステータス表示
function showStatus(message, type = "") {
    textStatus.textContent = message;
    textStatus.className = `json-status ${type}`;
}

// 文字列変換
function convertText() {
    const text = textInput.value;
    let result = text;

    switch (convertType.value) {
        case "upper":
            result = text.toUpperCase();
            break;

        case "lower":
            result = text.toLowerCase();
            break;

        case "full":
            result = text.replace(/[!-~]/g, char =>
                String.fromCharCode(char.charCodeAt(0) + 0xFEE0)
            );
            break;

        case "half":
            result = text
                .replace(/[！-～]/g, char =>
                    String.fromCharCode(char.charCodeAt(0) - 0xFEE0)
                )
                .replace(/　/g, " ");
            break;

        case "katakana":
            result = text.replace(/[\u3041-\u3096]/g, char =>
                String.fromCharCode(char.charCodeAt(0) + 0x60)
            );
            break;

        case "hiragana":
            result = text.replace(/[\u30A1-\u30F6]/g, char =>
                String.fromCharCode(char.charCodeAt(0) - 0x60)
            );
            break;

        case "trim":
            result = text.trim();
            break;

        case "removeLine":
            result = text.replace(/\r\n|\r|\n/g, "");
            break;
    }

    textOutput.value = result;
    showStatus("変換しました！", "success");
}

// 文字列置換
function replaceString() {
    const text = textInput.value;
    const search = searchText.value;

    if (!search) {
        showStatus("検索する文字を入力してください。", "error");
        return;
    }

    const result = text.split(search).join(replaceText.value);

    textOutput.value = result;
    showStatus("文字列を置換しました！", "success");
}

// クリア
function clearText() {
    textInput.value = "";
    textOutput.value = "";
    searchText.value = "";
    replaceText.value = "";

    showStatus("入力と結果をクリアしました。");
}

// コピー
async function copyText() {
    const output = textOutput.value;

    if (!output) {
        showStatus("コピーする結果がありません。", "error");
        return;
    }

    try {
        await navigator.clipboard.writeText(output);
        showStatus("コピーしました！", "success");
    } catch (error) {
        showStatus("コピーに失敗しました。", "error");
    }
}

// イベント設定
convertButton.addEventListener("click", convertText);
replaceButton.addEventListener("click", replaceString);
clearButton.addEventListener("click", clearText);
copyButton.addEventListener("click", copyText);
