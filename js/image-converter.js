
const imageInput = document.querySelector("#imageInput");
const uploadArea = document.querySelector("#uploadArea");
const imagePreview = document.querySelector("#imagePreview");
const previewImage = document.querySelector("#previewImage");
const imageName = document.querySelector("#imageName");
const imageSize = document.querySelector("#imageSize");
const removeButton = document.querySelector("#removeButton");

const outputFormat = document.querySelector("#outputFormat");
const quality = document.querySelector("#quality");
const qualityValue = document.querySelector("#qualityValue");
const qualityGroup = document.querySelector("#qualityGroup");
const backgroundColor = document.querySelector("#backgroundColor");
const backgroundGroup = document.querySelector("#backgroundGroup");

const convertButton = document.querySelector("#convertButton");
const downloadButton = document.querySelector("#downloadButton");
const message = document.querySelector("#message");

let selectedImage = null;
let originalFileName = "";
let previewUrl = null;
let downloadUrl = null;

function formatSize(bytes) {
    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function clearDownload() {
    if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
        downloadUrl = null;
    }

    downloadButton.hidden = true;
    downloadButton.removeAttribute("href");
}

function loadImage(file) {
    if (!file) return;

    const supportedTypes = [
        "image/png",
        "image/jpeg",
        "image/webp"
    ];

    if (!supportedTypes.includes(file.type)) {
        message.textContent = "PNG・JPG・WebP形式の画像を選択してください。";
        return;
    }

    if (file.size > 20 * 1024 * 1024) {
        message.textContent = "画像サイズは20MB以下にしてください。";
        return;
    }

    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        clearDownload();

        selectedImage = image;
        originalFileName = file.name;
        previewUrl = url;

        previewImage.src = url;
        imageName.textContent = file.name;
        imageSize.textContent = formatSize(file.size);

        imagePreview.hidden = false;
        convertButton.disabled = false;
        message.textContent = "画像を読み込みました！";
    };

    image.onerror = () => {
        URL.revokeObjectURL(url);
        message.textContent = "画像を読み込めませんでした。";
    };

    image.src = url;
}

function removeImage() {
    if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        previewUrl = null;
    }

    selectedImage = null;
    originalFileName = "";

    previewImage.removeAttribute("src");
    imagePreview.hidden = true;
    convertButton.disabled = true;

    imageInput.value = "";
    message.textContent = "";

    clearDownload();
}

imageInput.addEventListener("change", () => {
    loadImage(imageInput.files[0]);
});

removeButton.addEventListener("click", removeImage);

uploadArea.addEventListener("dragover", event => {
    event.preventDefault();
    uploadArea.classList.add("dragover");
});

uploadArea.addEventListener("dragleave", () => {
    uploadArea.classList.remove("dragover");
});

uploadArea.addEventListener("drop", event => {
    event.preventDefault();
    uploadArea.classList.remove("dragover");

    const file = event.dataTransfer.files[0];
    loadImage(file);
});

quality.addEventListener("input", () => {
    qualityValue.textContent = `${quality.value}%`;
});

function updateFormatSettings() {
    const isPng = outputFormat.value === "image/png";
    const isJpg = outputFormat.value === "image/jpeg";

    qualityGroup.hidden = isPng;
    backgroundGroup.hidden = !isJpg;
}

outputFormat.addEventListener("change", () => {
    updateFormatSettings();
    clearDownload();
    message.textContent = "";
});

quality.addEventListener("input", clearDownload);
backgroundColor.addEventListener("input", clearDownload);

function convertImage() {
    if (!selectedImage) return;

    clearDownload();
    message.textContent = "変換中...";

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    canvas.width = selectedImage.naturalWidth;
    canvas.height = selectedImage.naturalHeight;

    if (!context) {
        message.textContent = "画像の変換に失敗しました。";
        return;
    }

    if (outputFormat.value === "image/jpeg") {
        context.fillStyle = backgroundColor.value;
        context.fillRect(0, 0, canvas.width, canvas.height);
    }

    context.drawImage(selectedImage, 0, 0);

    const format = outputFormat.value;
    const extension = format === "image/jpeg"
        ? "jpg"
        : format.split("/")[1];

    const qualityValueNumber = Number(quality.value) / 100;

    canvas.toBlob(blob => {
        if (!blob) {
            message.textContent = "変換に失敗しました。別の画像を試してください。";
            return;
        }

        downloadUrl = URL.createObjectURL(blob);

        const baseName = originalFileName.replace(/\.[^/.]+$/, "");

        downloadButton.href = downloadUrl;
        downloadButton.download = `${baseName}.${extension}`;
        downloadButton.hidden = false;

        message.textContent = `変換完了！ ファイルサイズ：${formatSize(blob.size)}`;
    }, format, format === "image/png" ? undefined : qualityValueNumber);
}

convertButton.addEventListener("click", convertImage);

updateFormatSettings();
