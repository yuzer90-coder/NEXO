
const passwordOutput = document.querySelector("#passwordOutput");
const passwordLength = document.querySelector("#passwordLength");
const lengthValue = document.querySelector("#lengthValue");

const uppercase = document.querySelector("#uppercase");
const lowercase = document.querySelector("#lowercase");
const numbers = document.querySelector("#numbers");
const symbols = document.querySelector("#symbols");

const generateButton = document.querySelector("#generateButton");
const copyButton = document.querySelector("#copyButton");

const strengthText = document.querySelector("#strengthText");
const strengthFill = document.querySelector("#strengthFill");
const passwordMessage = document.querySelector("#passwordMessage");

// 使用する文字
const characterSets = {
    uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lowercase: "abcdefghijklmnopqrstuvwxyz",
    numbers: "0123456789",
    symbols: "!@#$%^&*()-_=+[]{};:,.?"
};

// 暗号学的に安全な乱数を取得
function secureRandom(max) {
    const range = 0x100000000;
    const limit = Math.floor(range / max) * max;
    const randomValues = new Uint32Array(1);

    let value;

    do {
        crypto.getRandomValues(randomValues);
        value = randomValues[0];
    } while (value >= limit);

    return value % max;
}

// 配列をランダムに並び替える
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = secureRandom(i + 1);
        [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
}

// パスワード生成
function generatePassword() {
    if (!crypto || !crypto.getRandomValues) {
        passwordMessage.textContent =
            "安全な乱数を利用できません。HTTPS環境で開いてください。";
        return;
    }

    const selectedSets = [];

    if (uppercase.checked) selectedSets.push(characterSets.uppercase);
    if (lowercase.checked) selectedSets.push(characterSets.lowercase);
    if (numbers.checked) selectedSets.push(characterSets.numbers);
    if (symbols.checked) selectedSets.push(characterSets.symbols);

    if (selectedSets.length === 0) {
        passwordMessage.textContent =
            "使用する文字を1種類以上選択してください。";
        return;
    }

    const length = Number(passwordLength.value);

    if (length < selectedSets.length) {
        passwordMessage.textContent =
            "文字数が少なすぎます。文字数を増やしてください。";
        return;
    }

    // 選択した種類から最低1文字ずつ取得
    const passwordCharacters = selectedSets.map(set => {
        return set[secureRandom(set.length)];
    });

    // 残りの文字をランダムに取得
    const allCharacters = selectedSets.join("");

    while (passwordCharacters.length < length) {
        passwordCharacters.push(
            allCharacters[secureRandom(allCharacters.length)]
        );
    }

    // 文字の順番をランダムにする
    const password = shuffle(passwordCharacters).join("");

    passwordOutput.value = password;
    copyButton.disabled = false;

    passwordMessage.textContent = "パスワードを生成しました！";

    updateStrength(password.length, allCharacters.length);
}

// パスワード強度の目安を表示
function updateStrength(length, characterCount) {
    const entropy = length * Math.log2(characterCount);

    let strength;
    let percentage;
    let color;

    if (entropy < 40) {
        strength = "弱い";
        percentage = 25;
        color = "#FF5C5C";
    } else if (entropy < 60) {
        strength = "普通";
        percentage = 50;
        color = "#FFB84D";
    } else if (entropy < 80) {
        strength = "強い";
        percentage = 75;
        color = "#53D8FF";
    } else {
        strength = "非常に強い";
        percentage = 100;
        color = "#39D98A";
    }

    strengthText.textContent = strength;
    strengthText.style.color = color;

    strengthFill.style.width = `${percentage}%`;
    strengthFill.style.background = color;
}

// クリップボードにコピー
async function copyPassword() {
    if (!passwordOutput.value) return;

    try {
        await navigator.clipboard.writeText(passwordOutput.value);
        passwordMessage.textContent = "コピーしました！";
    } catch (error) {
        passwordOutput.select();

        const copied = document.execCommand("copy");

        if (copied) {
            passwordMessage.textContent = "コピーしました！";
        } else {
            passwordMessage.textContent =
                "コピーできませんでした。手動でコピーしてください。";
        }
    }
}

// 文字数表示
passwordLength.addEventListener("input", () => {
    lengthValue.textContent = `${passwordLength.value}文字`;
});

// 生成ボタン
generateButton.addEventListener("click", generatePassword);

// コピー按钮
copyButton.addEventListener("click", copyPassword);

// 初期状態
copyButton.disabled = true;
