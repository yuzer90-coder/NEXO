
const qrText = document.querySelector("#qrText");
const qrSize = document.querySelector("#qrSize");
const qrColor = document.querySelector("#qrColor");
const qrBackground = document.querySelector("#qrBackground");

const generateButton = document.querySelector("#generateButton");
const downloadButton = document.querySelector("#downloadButton");

const qrResult = document.querySelector("#qrResult");
const qrCode = document.querySelector("#qrCode");
const qrMessage = document.querySelector("#qrMessage");

let currentQRCode = null;

// QRコード生成
function generateQR() {
    const text = qrText.value.trim();

    if (!text) {
        qrMessage.textContent = "URLまたはテキストを入力してください。";
        qrResult.hidden = true;
        return;
    }

    if (typeof QRCode === "undefined") {
        qrMessage.textContent = "QRコード生成ライブラリを読み込めませんでした。";
        return;
    }

    qrCode.innerHTML = "";

    const size = Number(qrSize.value);

    try {
        currentQRCode = new QRCode(qrCode, {
            text: text,
            width: size,
            height: size,
            colorDark: qrColor.value,
            colorLight: qrBackground.value,
            correctLevel: QRCode.CorrectLevel.H
        });

        qrResult.hidden = false;
        qrMessage.textContent = "QRコードを生成しました！";
    } catch (error) {
        currentQRCode = null;
        qrResult.hidden = true;
        qrMessage.textContent = "生成できませんでした。入力内容を短くして試してください。";
    }
}

// PNGダウンロード
function downloadQR() {
    const canvas = qrCode.querySelector("canvas");
    const image = qrCode.querySelector("img");

    let dataURL = null;

    if (canvas) {
        dataURL = canvas.toDataURL("image/png");
    } else if (image && image.src) {
        dataURL = image.src;
    }

    if (!dataURL) {
        qrMessage.textContent = "ダウンロードできるQRコードがありません。";
        return;
    }

    const link = document.createElement("a");
    link.href = dataURL;
    link.download = "NEXO-QR-Code.png";
    link.click();

    qrMessage.textContent = "ダウンロードを開始しました！";
}

// イベント設定
generateButton.addEventListener("click", generateQR);
downloadButton.addEventListener("click", downloadQR);

// Enterではなくボタンで生成する
qrText.addEventListener("keydown", event => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        generateQR();
    }
});
