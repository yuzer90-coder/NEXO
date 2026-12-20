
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
        if (this.errors.length === 0) {
            this.errors.push({ message, position });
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

        while (true) {
            this.skipWhitespace();

            if (this.index >= this.source.length) {
                this.error("オブジェクトを閉じる '}' がありません");
                return;
            }

            if (this.current() !== '"') {
                this.error("オブジェクトのキーは文字列である必要があります");
                return;
            }

            this.parseString();
            if (this.errors.length > 0) return;

            this.skipWhitespace();

            if (this.current() !== ":") {
                this.error("コロン ':' が必要です");
                return;
            }

            this.index++;
            this.parseValue();
            if (this.errors.length > 0) return;

            this.skipWhitespace();

            if (this.current() === "}") {
                this.index++;
                return;
            }

            if (this.index >= this.source.length) {
                this.error("オブジェクトを閉じる '}' がありません");
                return;
            }

            if (this.current() !== ",") {
                this.error("カンマ ',' または '}' が必要です");
                return;
            }

            const commaPosition = this.index;
            this.index++;
            this.skipWhitespace();

            if (this.current() === "}") {
                this.error("最後の要素の後に余分なカンマがあります", commaPosition);
                return;
            }
        }
    }

    parseArray() {
        this.index++;
        this.skipWhitespace();

        if (this.current() === "]") {
            this.index++;
            return;
        }

        while (true) {
            this.parseValue();
            if (this.errors.length > 0) return;

            this.skipWhitespace();

            if (this.current() === "]") {
                this.index++;
                return;
            }

            if (this.current() === "}") {
                this.error("配列を閉じる ']' がありません");
                return;
            }

            if (this.index >= this.source.length) {
                this.error("配列を閉じる ']' がありません");
                return;
            }

            if (this.current() !== ",") {
                this.error("カンマ ',' または ']' が必要です");
                return;
            }

            const commaPosition = this.index;
            this.index++;
            this.skipWhitespace();

            if (this.current() === "]") {
                this.error("最後の要素の後に余分なカンマがあります", commaPosition);
                return;
            }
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
