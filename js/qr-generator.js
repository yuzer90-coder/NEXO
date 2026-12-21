
const qrText = document.querySelector("#qrText");
const qrSize = document.querySelector("#qrSize");
const qrColor = document.querySelector("#qrColor");
const qrBackground = document.querySelector("#qrBackground");

const generateButton = document.querySelector("#generateButton");
const downloadButton = document.querySelector("#downloadButton");

const qrResult = document.querySelector("#qrResult");
const qrCode = document.querySelector("#qrCode");
const qrMessage = document.querySelector("#qrMessage");

const qrModeButtons = document.querySelectorAll(".qr-mode-button");
const qrInputLabel = document.querySelector("#qrInputLabel");
const qrCapacityStatus = document.querySelector("#qrCapacityStatus");

let currentMode = "text";
let currentQRCode = null;

// UTF-8対応
qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];

// URL形式チェック
function isValidURL(text) {
    try {
        const url = new URL(text);

        return (
            ["http:", "https:"].includes(url.protocol) &&
            url.hostname.includes(".")
        );
    } catch {
        return false;
    }
}

// QRコードを作成
function createQR(text) {
    const qr = qrcode(0, "H");
    qr.addData(text, "Byte");
    qr.make();

    return qr;
}

// モード切り替え
function changeQRMode(mode) {
    currentMode = mode;

    qrModeButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.mode === mode
        );
    });

    if (mode === "url") {
        qrInputLabel.textContent = "URL";
        qrText.placeholder = "https://example.com";
    } else {
        qrInputLabel.textContent = "テキスト";
        qrText.placeholder = "テキストを入力してください。";
    }

    resetQRResult();
    checkQRCapacity();
}

qrModeButtons.forEach(button => {
    button.addEventListener("click", () => {
        changeQRMode(button.dataset.mode);
    });
});

// QRコード生成
function generateQR() {
    const text = qrText.value.trim();

    if (!text) {
        qrMessage.textContent = currentMode === "url"
            ? "URLを入力してください。"
            : "テキストを入力してください。";
        qrResult.hidden = true;
        return;
    }

    if (currentMode === "url" && !isValidURL(text)) {
        qrMessage.textContent = "正しいURLを入力してください。";
        qrResult.hidden = true;
        return;
    }

    try {
        const qr = createQR(text);
        const size = Number(qrSize.value);

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        const moduleCount = qr.getModuleCount();
        const margin = 4;
        const cellSize = size / (moduleCount + margin * 2);

        canvas.width = size;
        canvas.height = size;

        context.fillStyle = qrBackground.value;
        context.fillRect(0, 0, size, size);

        context.fillStyle = qrColor.value;

        for (let row = 0; row < moduleCount; row++) {
            for (let col = 0; col < moduleCount; col++) {
                if (qr.isDark(row, col)) {
                    context.fillRect(
                        Math.floor((col + margin) * cellSize),
                        Math.floor((row + margin) * cellSize),
                        Math.ceil(cellSize),
                        Math.ceil(cellSize)
                    );
                }
            }
        }

        qrCode.innerHTML = "";
        qrCode.appendChild(canvas);

        currentQRCode = canvas;
        qrResult.hidden = false;
        qrMessage.textContent = "QRコードを生成しました！";

        checkQRCapacity();
    } catch (error) {
        currentQRCode = null;
        qrResult.hidden = true;
        qrCode.innerHTML = "";
        qrMessage.textContent =
            "生成できませんでした。入力内容を短くして試してください。";
    }
}

// PNGダウンロード
function downloadQR() {
    if (qrResult.hidden || !currentQRCode) {
        qrMessage.textContent = "先にQRコードを生成してください。";
        return;
    }

    const link = document.createElement("a");
    link.href = currentQRCode.toDataURL("image/png");
    link.download = "NEXO-QR-Code.png";
    link.click();

    qrMessage.textContent = "ダウンロードを開始しました！";
}

// リアルタイム生成可否判定
function checkQRCapacity() {
    const text = qrText.value.trim();

    if (!text) {
        qrCapacityStatus.textContent = "入力待ち";
        qrCapacityStatus.dataset.status = "waiting";
        return;
    }

    if (currentMode === "url" && !isValidURL(text)) {
        qrCapacityStatus.textContent = "URL形式が正しくありません";
        qrCapacityStatus.dataset.status = "error";
        return;
    }

    try {
        createQR(text);

        qrCapacityStatus.textContent = "生成可能";
        qrCapacityStatus.dataset.status = "success";
    } catch (error) {
        qrCapacityStatus.textContent = "生成不可（容量オーバー）";
        qrCapacityStatus.dataset.status = "error";
    }
}

// 生成結果をリセット
function resetQRResult() {
    qrResult.hidden = true;
    qrCode.innerHTML = "";
    currentQRCode = null;
    qrMessage.textContent = "";
}

// 入力・設定変更
qrText.addEventListener("input", () => {
    resetQRResult();
    checkQRCapacity();
});

qrSize.addEventListener("change", () => {
    resetQRResult();
    checkQRCapacity();
});

qrColor.addEventListener("input", () => {
    resetQRResult();
    checkQRCapacity();
});

qrBackground.addEventListener("input", () => {
    resetQRResult();
    checkQRCapacity();
});

// ボタンイベント
generateButton.addEventListener("click", generateQR);
downloadButton.addEventListener("click", downloadQR);

// Ctrl + Enterで生成
qrText.addEventListener("keydown", event => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        generateQR();
    }
});
