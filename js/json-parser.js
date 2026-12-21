
class JSONParser {
    constructor(source) {
        this.source = source;
        this.index = 0;
        this.errors = [];
    }

    current() {
        return this.source[this.index];
    }

    skipWhitespace() {
        while ([" ", "\t", "\n", "\r"].includes(this.current())) {
            this.index++;
        }
    }

    error(message, position = this.index) {
        if (this.errors.length >= 10) return;

        const beforeError = this.source.slice(0, position);

        const line = beforeError.split(/\r\n|\r|\n/).length;

        const lastNewline = Math.max(
            beforeError.lastIndexOf("\n"),
            beforeError.lastIndexOf("\r")
        );

        const column = Array.from(
            beforeError.slice(lastNewline + 1)
        ).length + 1;

        this.errors.push({
            message,
            position,
            line,
            column
        });
    }

    recover(endChars = [",", "}", "]"], stopAtString = false) {
        let objectDepth = 0;
        let arrayDepth = 0;
        let inString = false;
        let escaped = false;

        while (this.index < this.source.length) {
            const char = this.current();

            if (inString) {
                if (escaped) {
                    escaped = false;
                } else if (char === "\\") {
                    escaped = true;
                } else if (char === '"') {
                    inString = false;
                }

                this.index++;
                continue;
            }

            if (char === '"') {
                if (
                    stopAtString &&
                    objectDepth === 0 &&
                    arrayDepth === 0
                ) {
                    return;
                }

                inString = true;
                this.index++;
                continue;
            }

            if (char === "{") {
                objectDepth++;
            } else if (char === "}") {
                if (objectDepth > 0) {
                    objectDepth--;
                } else if (arrayDepth === 0 && endChars.includes(char)) {
                    return;
                }
            } else if (char === "[") {
                arrayDepth++;
            } else if (char === "]") {
                if (arrayDepth > 0) {
                    arrayDepth--;
                } else if (objectDepth === 0 && endChars.includes(char)) {
                    return;
                }
            }

            if (
                objectDepth === 0 &&
                arrayDepth === 0 &&
                endChars.includes(char)
            ) {
                return;
            }

            this.index++;
        }
    }

    parse() {
        this.skipWhitespace();

        if (this.index >= this.source.length) {
            this.error("JSONが空です");
            return this.errors;
        }

        this.parseValue();
        if (this.errors.length > 0) return this.errors;

        this.skipWhitespace();

        if (this.index < this.source.length) {
            this.error("予期しない文字があります");
        }

        return this.errors;
    }

    parseValue() {
        this.skipWhitespace();

        const char = this.current();

        if (char === "{") {
            this.parseObject();
        } else if (char === "[") {
            this.parseArray();
        } else if (char === '"') {
            this.parseString();
        } else if (char === "-" || this.isDigit(char)) {
            this.parseNumber();
        } else if (char === "t") {
            this.parseLiteral("true");
        } else if (char === "f") {
            this.parseLiteral("false");
        } else if (char === "n") {
            this.parseLiteral("null");
        } else {
            this.error("値が必要です");
        }
    }

    parseObject() {
        this.index++;
        this.skipWhitespace();

        if (this.current() === "}") {
            this.index++;
            return;
        }

        while (this.index < this.source.length && this.errors.length < 10) {
            this.skipWhitespace();

            if (this.current() === "}") {
                this.index++;
                return;
            }

            if (this.current() !== '"') {
                this.error("オブジェクトのキーは文字列である必要があります");

                this.recover([",", "}"], true);
                if (this.current() === '"') {
                    continue;
                }
                if (this.current() === ",") {
                    this.index++;
                    continue;
                }
                if (this.current() === "}") {
                    this.index++;
                    return;
                }
                return;
            }

            const errorCount = this.errors.length;
            this.parseString();

            if (this.errors.length > errorCount) return;

            this.skipWhitespace();

            if (this.current() !== ":") {
                this.error("コロン ':' が必要です");

                this.recover([",", "}"], true);
                if (this.current() === ",") {
                    this.index++;
                    continue;
                }
                if (this.current() === '"') {
                    continue;
                }
                return;
            }

            this.index++;

            const valueErrorCount = this.errors.length;
            this.parseValue();

            if (this.errors.length > valueErrorCount) {
                this.recover([",", "}"]);

                if (this.current() === ",") {
                    this.index++;
                    continue;
                }

                if (this.current() === "}") {
                    this.index++;
                    return;
                }

                return;
            }

            this.skipWhitespace();

            if (this.current() === "}") {
                this.index++;
                return;
            }

            if (this.current() === ",") {
                const commaPosition = this.index;
                this.index++;
                this.skipWhitespace();

                if (this.current() === "}") {
                    this.error("最後の要素の後に余分なカンマがあります", commaPosition);
                    return;
                }

                continue;
            }

            this.error("カンマ ',' または '}' が必要です");

            this.recover([",", "}"], true);
            if (this.current() === '"') {
                continue;
            }
            if (this.current() === ",") {
                this.index++;
                continue;
            }
            if (this.current() === "}") {
                this.index++;
                return;
            }
            return;
        }

        if (this.errors.length < 10) {
            this.error("オブジェクトを閉じる '}' がありません");
        }
    }

    parseArray() {
        this.index++;
        this.skipWhitespace();

        if (this.current() === "]") {
            this.index++;
            return;
        }

        while (this.index < this.source.length && this.errors.length < 10) {
            const errorCount = this.errors.length;

            this.parseValue();

            if (this.errors.length > errorCount) {
                this.recover([",", "]"]);

                if (this.current() === ",") {
                    this.index++;
                    continue;
                }

                if (this.current() === "]") {
                    this.index++;
                    return;
                }

                if (this.current() === '"') {
                    continue;
                }

                return;
            }

            this.skipWhitespace();

            if (this.current() === "]") {
                this.index++;
                return;
            }

            if (this.current() === ",") {
                const commaPosition = this.index;
                this.index++;
                this.skipWhitespace();

                if (this.current() === "]") {
                    this.error(
                        "最後の要素の後に余分なカンマがあります",
                        commaPosition
                    );
                    return;
                }

                continue;
            }

            if (this.current() === "}") {
                this.error("配列を閉じる ']' がありません");
                return;
            }

            if (this.index >= this.source.length) {
                this.error("配列を閉じる ']' がありません");
                return;
            }

            this.error("カンマ ',' または ']' が必要です");

            this.recover([",", "]"]);

            if (this.current() === ",") {
                this.index++;
                continue;
            }

            if (this.current() === "]") {
                this.index++;
                return;
            }

            if (this.current() === '"') {
                continue;
            }

            return;
        }

        if (this.errors.length < 10) {
            this.error("配列を閉じる ']' がありません");
        }
    }

    parseString() {
        this.index++;

        while (this.index < this.source.length) {
            const char = this.current();

            if (char === '"') {
                this.index++;
                return;
            }

            if (char === "\\") {
                const escapePosition = this.index;
                this.index++;

                const escaped = this.current();

                if (typeof escaped === "string" && '"\\/bfnrt'.includes(escaped)) {
                    this.index++;
                    continue;
                }

                if (escaped === "u") {
                    const hex = this.source.slice(
                        this.index + 1,
                        this.index + 5
                    );

                    if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
                        this.error("Unicodeエスケープが不正です", escapePosition);
                        return;
                    }

                    this.index += 5;
                    continue;
                }

                this.error("不正なエスケープ文字です", escapePosition);
                return;
            }

            if (char < " ") {
                this.error("文字列に制御文字を含めることはできません");
                this.index++;

                while (this.index < this.source.length) {
                    const current = this.current();

                    if (current === '"') {
                        this.index++;
                        return;
                    }

                    if (current === "\\") {
                        this.index += 2;
                        continue;
                    }

                    this.index++;
                }

                return;
            }

            this.index++;
        }

        this.error("文字列を閉じるダブルクォーテーションがありません");
    }

    parseNumber() {
        const start = this.index;
        const remaining = this.source.slice(start);

        const match = remaining.match(
            /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/
        );

        if (!match) {
            this.error("数値の形式が不正です");
            return;
        }

        this.index += match[0].length;

        const next = this.current();

        if (
            next !== undefined &&
            ![" ", "\t", "\n", "\r", ",", "]", "}"].includes(next)
        ) {
            this.error("数値の形式が不正です", this.index);
        }
    }

    parseLiteral(value) {
        if (
            this.source.slice(
                this.index,
                this.index + value.length
            ) === value
        ) {
            this.index += value.length;
        } else {
            this.error(`'${value}' が必要です`);
        }
    }

    isDigit(char) {
        return typeof char === "string" &&
            char >= "0" &&
            char <= "9";
    }
}
const testJSON = `{
    "name": "NEXO",
    "version": 1
    "tools": [
        "counter"
        "json",
        "image"
    ],
    "settings": {
        "theme": "dark"
        "enabled": true
    }
}`;

const parser = new JSONParser(testJSON);
const errors = parser.parse();

console.log("エラー数:", errors.length);
console.table(errors);