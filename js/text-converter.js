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
const replaceMode = document.querySelector("#replaceMode");
const ignoreCase = document.querySelector("#ignoreCase");
const inputCount = document.querySelector("#inputCount");
const outputCount = document.querySelector("#outputCount");
const outputToInputButton = document.querySelector("#outputToInputButton");
const swapButton = document.querySelector("#swapButton");
const downloadButton = document.querySelector("#downloadButton");

// ステータス表示
function showStatus(message, type = "") {
    textStatus.textContent = message;
    textStatus.className = `json-status ${type}`;
}

// 半角 → 全角
function toFullWidth(text) {
    return text
        .replace(/[!-~]/g, char =>
            String.fromCharCode(char.charCodeAt(0) + 0xFEE0)
        )
        .replace(/[\uFF61-\uFF9F]+/g, chars =>
            chars.normalize("NFKC")
        );
}

// 全角 → 半角
function toHalfWidth(text) {
    const kanaMap = {
        "。": "｡", "「": "｢", "」": "｣", "、": "､", "・": "･",
        "ヲ": "ｦ", "ァ": "ｧ", "ィ": "ｨ", "ゥ": "ｩ",
        "ェ": "ｪ", "ォ": "ｫ", "ャ": "ｬ", "ュ": "ｭ",
        "ョ": "ｮ", "ッ": "ｯ", "ー": "ｰ",
        "ア": "ｱ", "イ": "ｲ", "ウ": "ｳ", "エ": "ｴ", "オ": "ｵ",
        "カ": "ｶ", "キ": "ｷ", "ク": "ｸ", "ケ": "ｹ", "コ": "ｺ",
        "サ": "ｻ", "シ": "ｼ", "ス": "ｽ", "セ": "ｾ", "ソ": "ｿ",
        "タ": "ﾀ", "チ": "ﾁ", "ツ": "ﾂ", "テ": "ﾃ", "ト": "ﾄ",
        "ナ": "ﾅ", "ニ": "ﾆ", "ヌ": "ﾇ", "ネ": "ﾈ", "ノ": "ﾉ",
        "ハ": "ﾊ", "ヒ": "ﾋ", "フ": "ﾌ", "ヘ": "ﾍ", "ホ": "ﾎ",
        "マ": "ﾏ", "ミ": "ﾐ", "ム": "ﾑ", "メ": "ﾒ", "モ": "ﾓ",
        "ヤ": "ﾔ", "ユ": "ﾕ", "ヨ": "ﾖ",
        "ラ": "ﾗ", "リ": "ﾘ", "ル": "ﾙ", "レ": "ﾚ", "ロ": "ﾛ",
        "ワ": "ﾜ", "ン": "ﾝ",
        "゛": "ﾞ", "゜": "ﾟ"
    };

    return text
        .replace(/[！-～]/g, char =>
            String.fromCharCode(char.charCodeAt(0) - 0xFEE0)
        )
        .replace(/　/g, " ")
        .replace(/[ァ-ヶー。「」、・゛゜]+/g, chars => {
            return Array.from(chars, char => {
                const decomposed = char.normalize("NFD");

                if (
                    decomposed.length === 2 &&
                    (decomposed[1] === "\u3099" ||
                     decomposed[1] === "\u309A")
                ) {
                    const base = kanaMap[decomposed[0]];
                    const mark = decomposed[1] === "\u3099" ? "ﾞ" : "ﾟ";

                    return base ? base + mark : char;
                }

                return kanaMap[char] || char;
            }).join("");
        });
}

// 文字列変換
function convertText() {
    const text = textInput.value;

    if (!text.trim()) {
        showStatus("変換する文字列を入力してください。", "error");
        return;
    }

    let result = text;

    switch (convertType.value) {
        case "upper":
            result = text.toUpperCase();
            break;

        case "lower":
            result = text.toLowerCase();
            break;

        case "full":
            result = toFullWidth(text);
            break;

        case "half":
            result = toHalfWidth(text);
            break;

        case "katakana":
            result = text
                .normalize("NFC")
                .replace(/[\u3041-\u3096]/g, char =>
                    String.fromCharCode(char.charCodeAt(0) + 0x60)
                );
            break;

        case "hiragana":
            result = text
                .normalize("NFKC")
                .replace(/[\u30A1-\u30F6]/g, char =>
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
    updateTextCount();
}

// 文字列置換
function replaceString() {
    const text = textInput.value;
    const search = searchText.value;
    const replacement = replaceText.value;

    if (!text) {
        showStatus("置換する文字列を入力してください。", "error");
        return;
    }

    if (!search) {
        showStatus("検索する文字を入力してください。", "error");
        return;
    }

    const isIgnoreCase = ignoreCase.checked;
    const mode = replaceMode.value;

    let result = text;
    let count = 0;

    if (isIgnoreCase) {
        const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const flags = mode === "all" ? "gi" : "i";
        const regex = new RegExp(escapedSearch, flags);

        result = text.replace(regex, (...args) => {
            count++;
            return replacement;
        });
    } else {
        const parts = text.split(search);

        count = Math.min(
            parts.length - 1,
            mode === "all" ? Infinity : 1
        );

        if (mode === "all") {
            result = parts.join(replacement);
        } else if (count > 0) {
            result = parts[0] + replacement +
                parts.slice(1).join(search);
        }
    }

    textOutput.value = result;

    if (count === 0) {
        showStatus("一致する文字が見つかりませんでした。", "error");
        return;
    }

    showStatus(`${count}件の文字列を置換しました！`, "success");
    updateTextCount();
}

// クリア
function clearText() {
    textInput.value = "";
    textOutput.value = "";
    searchText.value = "";
    replaceText.value = "";

    showStatus("入力と結果をクリアしました。");
    updateTextCount();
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

// TXTファイルをダウンロード
function downloadText() {
    const output = textOutput.value;

    if (!output) {
        showStatus("ダウンロードする結果がありません。", "error");
        return;
    }

    const blob = new Blob([output], {
        type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "NEXO-text.txt";

    link.click();

    URL.revokeObjectURL(url);

    showStatus("TXTファイルをダウンロードしました！", "success");
}

// 文字数を更新
function updateTextCount() {
    inputCount.textContent = `${Array.from(textInput.value).length}文字`;
    outputCount.textContent = `${Array.from(textOutput.value).length}文字`;
}

// 結果を入力に戻す
function outputToInput() {
    if (!textOutput.value) {
        showStatus("戻せる変換結果がありません。", "error");
        return;
    }

    textInput.value = textOutput.value;
    textOutput.value = "";

    updateTextCount();

    showStatus("変換結果を入力欄に戻しました。", "success");
}

// 入力と結果を入れ替える
function swapText() {
    const input = textInput.value;
    const output = textOutput.value;

    if (!input && !output) {
        showStatus("入れ替える文字列がありません。", "error");
        return;
    }

    textInput.value = output;
    textOutput.value = input;

    updateTextCount();

    showStatus("入力と結果を入れ替えました！", "success");
}

// 入力変更時の処理
function handleInputChange() {
    textOutput.value = "";
    updateTextCount();
}

// イベント設定
convertButton.addEventListener("click", convertText);
replaceButton.addEventListener("click", replaceString);
clearButton.addEventListener("click", clearText);
copyButton.addEventListener("click", copyText);
textInput.addEventListener("input", handleInputChange);
textOutput.addEventListener("input", updateTextCount);
outputToInputButton.addEventListener("click", outputToInput);
swapButton.addEventListener("click", swapText);
downloadButton.addEventListener("click", downloadText);