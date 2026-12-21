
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
const excludeAmbiguous = document.querySelector("#excludeAmbiguous");
const visibilityButton = document.querySelector("#visibilityButton");
const passwordCount = document.querySelector("#passwordCount");
const passwordList = document.querySelector("#passwordList");
const customSymbols = document.querySelector("#customSymbols");
const allSymbolsButton = document.querySelector("#allSymbolsButton");

// 使用する文字
const characterSets = {
    uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lowercase: "abcdefghijklmnopqrstuvwxyz",
    numbers: "0123456789",
};

const defaultSymbols = "!@#$%^&*()-_=+[]{};:,.?";

// 紛らわしい文字
const ambiguousCharacters = "0O1Il";

let passwordsVisible = false;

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
    if (!globalThis.crypto?.getRandomValues) {
        passwordMessage.textContent =
            "安全な乱数を利用できません。HTTPS環境で開いてください。";
        return;
    }

    const selectedSets = [];

    if (uppercase.checked) selectedSets.push(characterSets.uppercase);
    if (lowercase.checked) selectedSets.push(characterSets.lowercase);
    if (numbers.checked) selectedSets.push(characterSets.numbers);

    if (symbols.checked) {
        const uniqueSymbols = [...new Set(customSymbols.value)];

        if (uniqueSymbols.length === 0) {
            passwordMessage.textContent =
                "使用する記号を1文字以上入力してください。";
            return;
        }

        selectedSets.push(uniqueSymbols.join(""));
    }

    if (excludeAmbiguous.checked) {
        for (let i = 0; i < selectedSets.length; i++) {
            selectedSets[i] = [...selectedSets[i]]
                .filter(char => !ambiguousCharacters.includes(char))
                .join("");
        }
    }

    if (selectedSets.length === 0 || selectedSets.some(set => !set.length)) {
        passwordMessage.textContent =
            "使用できる文字がありません。設定を確認してください。";
        return;
    }

    const length = Number(passwordLength.value);

    if (length < selectedSets.length) {
        passwordMessage.textContent =
            "文字数が少なすぎます。文字数を増やしてください。";
        return;
    }

    const allCharacters = selectedSets.join("");
    const count = Number(passwordCount.value);

    passwordList.innerHTML = "";
    passwordsVisible = false;

    for (let i = 0; i < count; i++) {
        const passwordCharacters = selectedSets.map(set => {
            return set[secureRandom(set.length)];
        });

        while (passwordCharacters.length < length) {
            passwordCharacters.push(
                allCharacters[secureRandom(allCharacters.length)]
            );
        }

        const password = shuffle(passwordCharacters).join("");

        const item = document.createElement("div");
        item.className = "password-list-item";

        const input = document.createElement("input");
        input.type = "password";
        input.value = password;
        input.readOnly = true;

        const visibility = document.createElement("button");
        visibility.type = "button";
        visibility.className = "visibility-button";
        visibility.textContent = "表示";

        visibility.addEventListener("click", () => {
            passwordsVisible = !passwordsVisible;

            updatePasswordVisibility();
        });

        const copy = document.createElement("button");
        copy.type = "button";
        copy.className = "copy-password-button";
        copy.textContent = "コピー";

        copy.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(password);
                passwordMessage.textContent =
                    `${i + 1}個目のパスワードをコピーしました！`;
            } catch (error) {
                passwordMessage.textContent =
                    "コピーできませんでした。";
            }
        });

        item.append(input, visibility, copy);
        passwordList.appendChild(item);
    }

    updatePasswordVisibility();

    passwordMessage.textContent =
        `${count}個のパスワードを生成しました！`;

    updateStrength(
        length,
        allCharacters.length,
        selectedSets.length
    );
}

// 一覧の表示・非表示を一括変更
function updatePasswordVisibility() {
    passwordList.querySelectorAll(".password-list-item").forEach(item => {
        const input = item.querySelector("input");
        const button = item.querySelector(".visibility-button");

        input.type = passwordsVisible ? "text" : "password";
        button.textContent = passwordsVisible ? "非表示" : "表示";
    });
}

// パスワード強度の目安を表示
// パスワード強度の目安を表示
function updateStrength(length, characterCount, setCount) {
    // 生成方法に合わせたエントロピーの推定
    const entropy =
        (length - setCount) * Math.log2(characterCount) +
        selectedCharacterEntropy(setCount);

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

// 各文字セットから1文字ずつ選ぶ部分の推定値
function selectedCharacterEntropy(setCount) {
    const selectedSets = [];

    if (uppercase.checked) selectedSets.push(characterSets.uppercase);
    if (lowercase.checked) selectedSets.push(characterSets.lowercase);
    if (numbers.checked) selectedSets.push(characterSets.numbers);
    if (symbols.checked) {
        selectedSets.push(
            [...new Set(customSymbols.value)].join("")
        );
    }

    const sizes = selectedSets.map(set => {
        if (!excludeAmbiguous.checked) return set.length;

        return [...set].filter(
            char => !ambiguousCharacters.includes(char)
        ).length;
    });

    return sizes.reduce((total, size) => {
        return total + Math.log2(size);
    }, 0);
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

// 記号をすべて選択
allSymbolsButton.addEventListener("click", () => {
    customSymbols.value = defaultSymbols;
});