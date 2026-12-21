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
const loadingStatus = document.querySelector("#loadingStatus");
const imageDimensions = document.querySelector("#imageDimensions");
const resultInfo = document.querySelector("#resultInfo");
const resultDimensions = document.querySelector("#resultDimensions");
const resultSize = document.querySelector("#resultSize");
const sizeDifference = document.querySelector("#sizeDifference");
const resizeWidth = document.querySelector("#resizeWidth");
const resizeHeight = document.querySelector("#resizeHeight");
const keepRatio = document.querySelector("#keepRatio");
const resultPreview = document.querySelector("#resultPreview");
const resultPreviewImage = document.querySelector("#resultPreviewImage");
const resizePreview = document.querySelector("#resizePreview");
const resizeHandles = document.querySelectorAll(".resize-handle");
const resetSizeButton = document.querySelector("#resetSizeButton");
const resizeFrame = document.querySelector("#resizeFrame");

let cropX = 0;
let cropY = 0;
let previewScale = 1;
let originalFileSize = 0;
let loadRequestId = 0;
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

    resultPreviewImage.removeAttribute("src");
    resultPreview.hidden = true;

    resultInfo.hidden = true;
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

    const requestId = ++loadRequestId;

    loadingStatus.textContent = "画像を読み込み中...";
    message.textContent = "";

    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
        if (requestId !== loadRequestId) {
            URL.revokeObjectURL(url);
            return;
        }

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        clearDownload();

        selectedImage = image;
        originalFileName = file.name;
        previewUrl = url;

        cropX = 0;
        cropY = 0;

        resizeWidth.value = image.naturalWidth;
        resizeHeight.value = image.naturalHeight;

        imageName.textContent = file.name;
        imageSize.textContent = formatSize(file.size);

        imageDimensions.textContent =
            `${image.naturalWidth} × ${image.naturalHeight} px`;

        originalFileSize = file.size;
        resultInfo.hidden = true;

        imagePreview.hidden = false;

        previewImage.src = url;

        const previewStyle = getComputedStyle(imagePreview);

        const horizontalPadding =
            parseFloat(previewStyle.paddingLeft) +
            parseFloat(previewStyle.paddingRight);

        const availableWidth =
            imagePreview.clientWidth - horizontalPadding - 40;

        previewScale = Math.min(
            1,
            availableWidth / image.naturalWidth,
            500 / image.naturalHeight
        );

        previewImage.style.width = `${image.naturalWidth * previewScale}px`;
        previewImage.style.height = `${image.naturalHeight * previewScale}px`;

        updateResizePreview();
        convertButton.disabled = false;

        loadingStatus.textContent = "";
        message.textContent = "画像を読み込みました！";
    };

    image.onerror = () => {
        URL.revokeObjectURL(url);

        if (requestId !== loadRequestId) return;

        selectedImage = null;
        originalFileName = "";

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            previewUrl = null;
        }

        imagePreview.hidden = true;
        convertButton.disabled = true;

        loadingStatus.textContent = "";
        message.textContent = "画像を読み込めませんでした。";
    };

    image.src = url;
}

function removeImage() {
    loadRequestId++;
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
    imageInput.value = "";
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

    const width = Number(resizeWidth.value);
    const height = Number(resizeHeight.value);

    if (
        !Number.isInteger(width) ||
        !Number.isInteger(height) ||
        width < 1 ||
        height < 1 ||
        width > 8192 ||
        height > 8192 ||
        width * height > 40000000
    ) {
        message.textContent =
            "画像サイズは各辺8192px以下、総画素数4000万以下にしてください。";
        return;
    }

    canvas.width = width;
    canvas.height = height;

    if (!context) {
        message.textContent = "画像の変換に失敗しました。";
        return;
    }

    if (outputFormat.value === "image/jpeg") {
        context.fillStyle = backgroundColor.value;
        context.fillRect(0, 0, canvas.width, canvas.height);
    }

    context.drawImage(
        selectedImage,
        cropX,
        cropY,
        Number(resizeWidth.value),
        Number(resizeHeight.value),
        0,
        0,
        canvas.width,
        canvas.height
    );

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

        // 変換後のプレビュー
        resultPreviewImage.src = downloadUrl;
        resultPreview.hidden = false;

        const baseName = originalFileName.replace(/\.[^/.]+$/, "");

        downloadButton.href = downloadUrl;
        downloadButton.download = `${baseName}.${extension}`;
        downloadButton.hidden = false;

        // 変換後の画像情報
        resultDimensions.textContent =
            `${canvas.width} × ${canvas.height} px`;

        resultSize.textContent = formatSize(blob.size);

        // 容量の変化率
        const difference = originalFileSize - blob.size;
        const percentage = (difference / originalFileSize) * 100;

        if (difference > 0) {
            sizeDifference.textContent =
                `${percentage.toFixed(1)}% 削減`;
            sizeDifference.className = "reduced";
        } else if (difference < 0) {
            sizeDifference.textContent =
                `${Math.abs(percentage).toFixed(1)}% 増加`;
            sizeDifference.className = "increased";
        } else {
            sizeDifference.textContent = "変化なし";
            sizeDifference.className = "";
        }

        resultInfo.hidden = false;

        message.textContent = "変換完了！";
    }, format, format === "image/png" ? undefined : qualityValueNumber);
}
resizeWidth.addEventListener("input", () => {
    if (!selectedImage) return;

    let width = Number(resizeWidth.value);

    if (!Number.isInteger(width) || width < 1) return;

    width = Math.min(width, selectedImage.naturalWidth - cropX);
    resizeWidth.value = width;

    if (keepRatio.checked) {
        const ratio = selectedImage.naturalHeight / selectedImage.naturalWidth;
        resizeHeight.value = Math.max(1, Math.round(width * ratio));
    }

    updateResizePreview();
    clearDownload();
});

resizeHeight.addEventListener("input", () => {
    if (!selectedImage) return;

    let height = Number(resizeHeight.value);

    if (!Number.isInteger(height) || height < 1) return;

    height = Math.min(height, selectedImage.naturalHeight - cropY);
    resizeHeight.value = height;

    if (keepRatio.checked) {
        const ratio = selectedImage.naturalWidth / selectedImage.naturalHeight;
        resizeWidth.value = Math.max(1, Math.round(height * ratio));
    }

    updateResizePreview();
    clearDownload();
});

convertButton.addEventListener("click", convertImage);

updateFormatSettings();
let isResizing = false;

let startX = 0;
let startY = 0;
let startWidth = 0;
let startHeight = 0;
let startCropX = 0;
let startCropY = 0;

let activeHandle = null;

resizeHandles.forEach(handle => {
    handle.addEventListener("pointerdown", event => {
        if (!selectedImage) return;

        event.preventDefault();

        isResizing = true;
        activeHandle = handle.dataset.handle;

        startX = event.clientX;
        startY = event.clientY;

        startWidth = Number(resizeWidth.value);
        startHeight = Number(resizeHeight.value);

        startCropX = cropX;
        startCropY = cropY;

        handle.setPointerCapture(event.pointerId);
    });

    handle.addEventListener("pointermove", event => {
        if (!isResizing || !selectedImage) return;

        const deltaX = (event.clientX - startX) / previewScale;
        const deltaY = (event.clientY - startY) / previewScale;

        let x = startCropX;
        let y = startCropY;
        let width = startWidth;
        let height = startHeight;

        const left = activeHandle.includes("left");
        const right = activeHandle.includes("right");
        const top = activeHandle.includes("top");
        const bottom = activeHandle.includes("bottom");

        if (left) {
            x += deltaX;
            width -= deltaX;
        }

        if (right) {
            width += deltaX;
        }

        if (top) {
            y += deltaY;
            height -= deltaY;
        }

        if (bottom) {
            height += deltaY;
        }

        const ratio = startWidth / startHeight;

        if (keepRatio.checked) {
            if ((left || right) && (top || bottom)) {
                // 四隅の操作
                if (
                    Math.abs(deltaX / startWidth) >
                    Math.abs(deltaY / startHeight)
                ) {
                    height = width / ratio;
                } else {
                    width = height * ratio;
                }

                if (left) x = startCropX + startWidth - width;
                if (top) y = startCropY + startHeight - height;

            } else if (left || right) {
                // 左右の辺を操作
                height = width / ratio;
                y = startCropY + (startHeight - height) / 2;

            } else {
                // 上下の辺を操作
                width = height * ratio;
                x = startCropX + (startWidth - width) / 2;
            }
        }

        // 最小サイズを確保
        width = Math.max(1, width);
        height = Math.max(1, height);

        // 画像の範囲内に収める
        x = Math.max(0, Math.min(x, selectedImage.naturalWidth - 1));
        y = Math.max(0, Math.min(y, selectedImage.naturalHeight - 1));

        width = Math.min(width, selectedImage.naturalWidth - x);
        height = Math.min(height, selectedImage.naturalHeight - y);

        cropX = Math.round(x);
        cropY = Math.round(y);

        resizeWidth.value = Math.max(1, Math.round(width));
        resizeHeight.value = Math.max(1, Math.round(height));

        updateResizePreview();
        clearDownload();
    });

    function stopResizing() {
        isResizing = false;
        activeHandle = null;
    }

    handle.addEventListener("pointerup", stopResizing);
    handle.addEventListener("pointercancel", stopResizing);
});
function updateResizePreview() {
    if (!selectedImage) return;

    const width = Number(resizeWidth.value);
    const height = Number(resizeHeight.value);

    if (
        !Number.isInteger(width) ||
        !Number.isInteger(height) ||
        width < 1 ||
        height < 1
    ) return;

    const left = cropX * previewScale;
    const top = cropY * previewScale;
    const frameWidth = width * previewScale;
    const frameHeight = height * previewScale;

    const imageWidth = selectedImage.naturalWidth * previewScale;
    const imageHeight = selectedImage.naturalHeight * previewScale;

    resizeFrame.style.left = `${left}px`;
    resizeFrame.style.top = `${top}px`;
    resizeFrame.style.width = `${frameWidth}px`;
    resizeFrame.style.height = `${frameHeight}px`;

    // 上側
    const shadeTop = document.querySelector(".crop-shade-top");
    shadeTop.style.cssText = `
        left: 0;
        top: 0;
        width: ${imageWidth}px;
        height: ${top}px;
    `;

    // 下側
    const shadeBottom = document.querySelector(".crop-shade-bottom");
    shadeBottom.style.cssText = `
        left: 0;
        top: ${top + frameHeight}px;
        width: ${imageWidth}px;
        height: ${imageHeight - top - frameHeight}px;
    `;

    // 左側
    const shadeLeft = document.querySelector(".crop-shade-left");
    shadeLeft.style.cssText = `
        left: 0;
        top: ${top}px;
        width: ${left}px;
        height: ${frameHeight}px;
    `;

    // 右側
    const shadeRight = document.querySelector(".crop-shade-right");
    shadeRight.style.cssText = `
        left: ${left + frameWidth}px;
        top: ${top}px;
        width: ${imageWidth - left - frameWidth}px;
        height: ${frameHeight}px;
    `;
    console.log({
        imageWidth: selectedImage.naturalWidth * previewScale,
        frameRight: cropX * previewScale + Number(resizeWidth.value) * previewScale,
        previewWidth: resizePreview.clientWidth,
        frameWidth: resizeFrame.getBoundingClientRect().width,
        frameRightEdge: resizeFrame.getBoundingClientRect().right,
        previewRightEdge: resizePreview.getBoundingClientRect().right
    });
}
resetSizeButton.addEventListener("click", () => {
    if (!selectedImage) return;

    cropX = 0;
    cropY = 0;

    resizeWidth.value = selectedImage.naturalWidth;
    resizeHeight.value = selectedImage.naturalHeight;

    updateResizePreview();
    clearDownload();
});