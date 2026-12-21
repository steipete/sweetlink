# Shared regular expressions

Use the existing slash patterns in [src/util/regex.ts](../src/util/regex.ts) when normalizing URLs. `TRAILING_SLASH_PATTERN` removes all trailing slashes. `OPTIONAL_TRAILING_SLASH_PATTERN` removes at most one. Keep that distinction when working with existing endpoints.

For a new typed pattern, use `regex.as` from `arkregex` and pass flags separately. Define reused patterns at module scope. Use `String.raw` when backslashes would otherwise need double escaping. Keep stateful global expressions local to the operation that consumes them.
