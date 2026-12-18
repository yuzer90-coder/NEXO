
const textInput = document.querySelector("#textInput");
const clearButton = document.querySelector("#clearButton");

const totalCount = document.querySelector("#totalCount");
const noSpaceCount = document.querySelector("#noSpaceCount");
const lineCount = document.querySelector("#lineCount");
const byteCount = document.querySelector("#byteCount");

function updateCounts() {
    const text = textInput.value;

    // 空白・改行を含む文字数
    totalCount.textContent = Array.from(text).length;

    // 空白・改行を除いた文字数
    noSpaceCount.textContent = Array.from(
        text.replace(/\s/g, "")
    ).length;

    // 行数
    lineCount.textContent = text.length === 0
        ? 0
        : text.split(/\r\n|\r|\n/).length;

    // UTF-8のバイト数
    byteCount.textContent = new TextEncoder().encode(text).length;
}

// 入力するたびに更新
textInput.addEventListener("input", updateCounts);

// クリアボタン
clearButton.addEventListener("click", () => {
    textInput.value = "";
    updateCounts();
});

updateCounts();
