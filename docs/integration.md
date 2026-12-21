# Connect a web app

Start with the [server handshake](backend.md) and [browser client](../browser.md). The [basic web example](../examples/basic-web/README.md) shows a manual connection, a TLS check and a session indicator.

## Respond to the CLI

For an authorized development session, `sweetlink open` adds `sweetlink=auto` to the URL. The CLI can also dispatch a `sweetlink:cli-auto` event or leave a pending flag in session storage during navigation. Treat these as requests to run the authenticated handshake. They do not grant permission.

Register the event listener once on mount and remove it when leaving the page. Avoid overlapping requests when navigation and an event happen together. A simple integration using the browser guide's `enableSweetLink` function looks like this.

```ts
let pending = false;

async function activate() {
  if (pending) return;
  pending = true;
  try {
    await enableSweetLink();
    const url = new URL(location.href);
    url.searchParams.delete("sweetlink");
    history.replaceState(history.state, "", url);
    sessionStorage.removeItem("sweetlink:auto");
  } catch (error) {
    console.warn("SweetLink activation failed", error);
  } finally {
    pending = false;
  }
}

window.addEventListener("sweetlink:cli-auto", activate);
if (new URL(location.href).searchParams.get("sweetlink") === "auto" ||
    sessionStorage.getItem("sweetlink:auto") === "pending") {
  void activate();
}
```

Listen for `sweetlink:status` or use `onStatusSnapshot` to show connection state and the codename. Use the codename or the ID from `sweetlink sessions` in subsequent commands.
