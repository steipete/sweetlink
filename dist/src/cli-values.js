import { CommanderError } from "commander";
function invalid(message) {
    // Commander includes the raw token in invalidArgument errors, even when it contains a key.
    throw new CommanderError(1, "commander.missingValue", message);
}
export function validateCliValues(program) {
    // Commander parses global flags even after a subcommand, before parsing local flags.
    const flags = new Set(["--", "-h", "--help"]);
    function register(command) {
        for (const option of command.options) {
            if (option.short)
                flags.add(option.short);
            if (option.long)
                flags.add(option.long);
            if (!option.required)
                continue;
            const parse = option.parseArg;
            option.argParser((value, previous) => {
                // Validate before numeric conversion and before repeated options replace earlier values.
                const flag = value.split("=", 1)[0] ?? "";
                const script = option.long === "--code" || option.long === "--before-script";
                if (!value.trim() || flags.has(flag) || (!script && /^--[a-z]/i.test(flag))) {
                    invalid(`${option.long} requires a value that is not blank.`);
                }
                if (option.long === "--routes" && !value.split(",").some((route) => route.trim())) {
                    invalid("--routes cannot be an empty list.");
                }
                if (parse)
                    return parse(value, previous);
                if (option.variadic)
                    return Array.isArray(previous) ? [...previous, value] : [value];
                return value;
            });
        }
        const first = command.registeredArguments[0];
        if (first?.required) {
            command.hook("preAction", () => {
                const values = first.variadic ? command.args : command.args.slice(0, 1);
                if (values.some((value) => !value.trim()))
                    invalid(`${first.name()} must not be blank.`);
            });
        }
        for (const child of command.commands)
            register(child);
    }
    register(program);
}
//# sourceMappingURL=cli-values.js.map