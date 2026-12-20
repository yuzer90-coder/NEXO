
const textInput = document.querySelector("#textInput");
const clearButton = document.querySelector("#clearButton");
const copyTextButton = document.querySelector("#copyTextButton");
const limitSelect = document.querySelector("#limitSelect");

const totalCount = document.querySelector("#totalCount");
const noSpaceCount = document.querySelector("#noSpaceCount");
const lineCount = document.querySelector("#lineCount");
const byteCount = document.querySelector("#byteCount");

const limitStatus = document.querySelector("#limitStatus");
const copyStatus = document.querySelector("#copyStatus");

function updateCounts() {
    const text = textInput.value;

    const total = Array.from(text).length;
    const noSpace = Array.from(text.replace(/\s/g, "")).length;
    const lines = text.length === 0
        ? 0
        : text.split(/\r\n|\r|\n/).length;
    const bytes = new TextEncoder().encode(text).length;

    totalCount.textContent = total;
    noSpaceCount.textContent = noSpace;
    lineCount.textContent = lines;
    byteCount.textContent = bytes;

    updateLimit(total);
}

function updateLimit(total) {
    const limit = Number(limitSelect.value);

    limitStatus.className = "limit-status";

    if (limit === 0) {
        limitStatus.textContent = "文字数制限はありません";
        return;
    }

    const remaining = limit - total;

    if (remaining > 0) {
        limitStatus.textContent = `残り ${remaining.toLocaleString()} 文字`;
    } else if (remaining === 0) {
        limitStatus.textContent = "文字数制限に達しました";
        limitStatus.classList.add("warning");
    } else {
        limitStatus.textContent =
            `制限を ${Math.abs(remaining).toLocaleString()} 文字超過しています`;
        limitStatus.classList.add("error");
    }
}

async function copyText(text, message) {
    try {
        await navigator.clipboard.writeText(text);
        copyStatus.textContent = message;
    } catch (error) {
        copyStatus.textContent = "コピーに失敗しました";
    }
}

// 入力するたびに更新
textInput.addEventListener("input", updateCounts);

// 文字数制限の変更
limitSelect.addEventListener("change", updateCounts);

// 文章をコピー
copyTextButton.addEventListener("click", () => {
    copyText(textInput.value, "文章をコピーしました！");
});

// 集計結果をコピー
document.querySelectorAll(".copy-count").forEach(button => {
    button.addEventListener("click", () => {
        const target = document.getElementById(button.dataset.target);

        copyText(target.textContent, `${target.previousElementSibling.textContent}をコピーしました！`);
    });
});

// クリア
clearButton.addEventListener("click", () => {
    textInput.value = "";
    copyStatus.textContent = "";
    updateCounts();
});

updateCounts();
